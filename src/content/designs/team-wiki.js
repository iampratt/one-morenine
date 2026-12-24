import { bars, card, recap, seq, step, table, tip } from './helpers.js';

const m = (wikiLost, wikiReads) => ({ wikiLost, wikiReads });
export default {
  lesson: {
    title: 'Design a Team Wiki',
    summary: 'Build pages that a team writes together: a tree that you can move, edits that do not get lost, and search that keeps secrets.',
    level: 'intermediate',
    metrics: ['wikiLost', 'wikiReads'],
    legend: [['req', 'read a page'], ['write', 'save'], ['msg', 'job or rule'], ['push', 'page from the cache'], ['kill', 'refused save'], ['poison', 'secret page shown']],
    goals: [
      { text: 'Store a page tree that is cheap to move', step: 2 },
      { text: 'Stop one save from erasing another', step: 5 },
      { text: 'Keep every version of a page', step: 6 },
      { text: 'Calculate what a cache saves', step: 7 },
      { text: 'Filter search by what a person may see', step: 10 },
    ],
    steps: [
      step('One guide', 'setup', 'One guide for the whole team',
        ['Dara writes the guide “What to do when the shop is down” in the team wiki. Tom adds phone numbers. At night, 30 people may need the page at the same time.', 'It looks simple: save text, show text. But pages move, two people edit at once, and some pages are secret. Each of these can break the guide.'],
        m('—', '—'), card('What the wiki must do', ['pages inside pages', 'no edit gets lost', 'fast for readers', '! secret pages stay secret'])),
      step('Page tree', 'technique', 'Each page knows its parent',
        ['Pages live inside other pages: Team, then On-Call, then Guide. How do we save that? We could write the full path into each page, such as “Team/On-Call/Guide”.', 'Better: each page has an <b>id</b> that never changes, and the id of its parent. The path is not saved. The wiki follows the parents and builds it when someone looks.'],
        m('possible', '—'), table('Three rows', ['id', 'title', 'parent'], [['Page', '1', 'Team', '—'], ['Page', '2', 'On-Call', '1'], ['Page', '3', 'Guide', '2']])),
      step('Move', 'solution', 'Move a folder with one change',
        ['Tom moves On-Call from Team to Engineering. It has 80 pages inside. With full paths, the wiki must now change 81 rows.', 'With parents, it changes one: the parent of On-Call. All 80 pages move with it, because they still point to On-Call. One rule is needed: a page must never move into its own child, or the tree becomes a ring.'],
        m('possible', '—'), bars('Rows to change for the move', [['Full path', 1, '81', 'red'], ['Parent id', 0.02, '1', 'green']])),
      step('Links', 'technique', 'Link to the id, not to the title',
        ['Other pages link to the guide. Dara renames it from “Guide” to “Shop is down”. If links used the title, they would all be dead now.', 'So a link holds the id, 3. The wiki looks up the present title when it shows the page. For old web addresses outside the wiki, keep a <b>redirect</b>: the old address leads to the new one.'],
        m('possible', '—'), table('After the new title', ['link holds', 'works?'], [['By title', 'Guide', 'bad:no'], ['By id', '3', 'good:yes'], ['Old address', 'redirect to 3', 'good:yes']]),
        ['warn', 'Lead each redirect straight to the page. A redirect to a redirect fails in some wikis.']),
      step('Lost edit', 'problem', 'Tom saves, and Dara’s text is gone',
        ['Dara and Tom open the guide at the same time. Dara adds a step about the database and saves. A minute later, Tom adds a phone number and saves.', 'Tom’s screen still had the old text. His save writes the full page, without Dara’s step. Nobody gets an error. At night, someone follows the guide and misses the step.'],
        m('yes: silently', '—'), seq('The second save wins', ['Dara', 'Page', 'Tom'], ['1>0 blue text', '1>2 blue text', '0>1 green + database step', '2>1 red + phone, old text'])),
      step('Version check', 'solution', 'Save only if nobody was faster',
        ['Each page has a <b>version</b> number. Tom read version 7, so his save says: “this changes version 7”. But Dara’s save already made version 8.', 'The wiki refuses his save and shows both texts. Tom adds his phone number to version 8 and saves again. Two people who change different parts can also be merged by the program.'],
        m('none', '—'), seq('Refused, then merged', ['Dara', 'Page', 'Tom'], ['0>1 green save on 7: now 8', '2>1 red save on 7', '1>2~ amber no: it is 8', '2>1 green save on 8: now 9']),
        ['insight', 'This suits a wiki, where most edits do not meet. For live typing together, see the lesson on collaborative docs.']),
      step('History', 'technique', 'Never write over the old text',
        ['A new helper deletes half of the guide by mistake. With one saved text, it is gone for ever.', 'So each save adds a new version and leaves the old ones alone. The page row only points to the newest one. To repair the guide, Dara opens version 9 and saves it again. It becomes version 11. The bad version 10 stays in the history.'],
        m('none', '—'), table('Versions of page 3', ['by', 'what'], [['9', 'Tom', 'good:full guide'], ['10', 'helper', 'bad:half is missing'], ['11', 'Dara', 'good:copy of 9']])),
      step('Many readers', 'tradeoff', 'Build a page once, show it often',
        ['People read far more than they write. To build a page, the wiki reads the text, the links and the titles. At 200 views a second, that is much work for the same result.', 'So it keeps finished pages in a <b>cache</b>. If 95 of 100 views come from the cache, only 10 a second need a build. Each save removes that page from the cache.'],
        m('none', '10 a second'), card('The sum (example numbers)', ['200 views a second', '95% from the cache: 190', '= 5% to build: 10 a second', '! after a save: remove that page'])),
      step('Search', 'technique', 'Search learns a little later',
        ['Search needs its own index: a list of words and the pages that contain them. To update it takes time. Dara should not wait for that when she saves.', 'So the save puts a small job in a <b>queue</b>. A worker takes it and updates the index. For some seconds, search shows the old text. The page itself is always right.'],
        m('none', '10 a second'), seq('Save now, search later', ['Dara', 'Wiki', 'Queue', 'Index'], ['0>1 blue save', '1>0 green saved', '1>2 violet page 3 changed', '2>3 violet new words'])),
      step('Secret found', 'problem', 'Search shows a secret page',
        ['The page “New salaries” is in the folder HR, and only two people may open it. Tom searches for “salaries”.', 'He cannot open the page. But the result shows its title and one line of text: “Tom: 52,000”. The page asked for permission. The search did not. The index holds all words of all pages, also the secret ones.'],
        m('none', '10 a second'), table('Tom and “New salaries”', ['asks for permission', 'Tom sees'], [['Open the page', 'good:yes', 'good:nothing'], ['Search', 'bad:no', 'bad:title and text']])),
      step('Filter', 'solution', 'One rule for the page and the search',
        ['A page takes the rules of its parent, unless it has stricter ones. HR allows two people, so all pages inside do too. When HR changes, its children follow.', 'The wiki asks the same rule at each place: for a page, for a copy in the cache, and for a search result. Tom’s search now returns nothing, not even “1 hidden result”.'],
        m('none', '10 a second'), card('May Tom see page 41?', ['41 New salaries: no own rule', '→ parent HR: Ana and Raj only', '= Tom: no', '# ask here for page, cache and search']),
        ['warn', 'When a secret page moves to an open folder, it becomes open. Show a warning before the move.']),
      recap([['A page has an id and a parent.', 'A move or a new title changes one row, and links stay alive.'], ['Each save names its version.', 'The wiki refuses an old one, and the history keeps all texts.'], ['Ask for permission everywhere.', 'The page, the cache and the search use the same rule.']],
        'Use this for pages that many read and few change. If many people type in one text at the same moment, you need live editing.', m('none', '10 a second')),
    ],
  },
  story: `
d p 0,0.2 Dara
t p 0,2.2 Tom
w b 1.6,1.2 blue server Wiki Server
s d 3.1,1.2 database Page Store
c b 1.6,-0.3 yellow zap Page Cache|finished pages
r b 3.1,-0.3 purple shield Access Rules|parent decides
q q 1.7,2.7 3 Jobs
i b 3.2,2.7 green search Search Index
h d 4.6,1.2 layers History
pt b 1.6,1.2 blue users Team|page 1
po b 3.1,0.2 yellow bell On-Call|page 2
pe b 3.1,2.3 green code Engineering|page 5
pg b 4.6,1.2 orange book Guide|page 3
px b 1.6,2.7 purple file Other Page|has a link
links d>w t>w w<>s
1 +d +t +w +s
d #b writes the guide
t #b adds phone numbers
d>w write 1
t>w write 0.6
w<>s write 1
2 -d -t -w -s +pt +po +pg
link pt>po po>pg
po #g parent: 1
pg #g parent: 2
pt>po msg 0.8
po>pg msg 0.8
3 +pe
cut pt>po
link pt>pe pe>po
po #g parent: now 5
pg #b no change
pt>pe msg 0.6
pe>po msg 1.2
po>pg msg 1.2
4 -pt -pe -po +px
link px>pg
pg = Shop is down|page 3
px #g link holds: 3
pg #a new title
px>pg req 1.2
5 -px -pg +d +t +w +s
d #a added a step
t #a has the old text
s #r Dara's step is gone
d>w write 0.5
t>w write 1.5
w<>s write 1
6
s #g version 8
t #a saves on 7: refused
w #g compares the numbers
d>w write 0.6
t>w kill 1.2
w<>s write 0.8
7 +h
link s>h
h #g keeps 9, 10 and 11
s #g newest: 11
d #b saves version 9 again
d>w write 1
w<>s write 1
s>h write 1
8 +c
link w<>c
c #g 190 of 200 a second
w #g builds only 10
t>w req 5
w<>c push 5
w<>s req 0.4
9 -c -h +q +i
cut w>c s>h
link w>q q>i
d #g saved at once
i #a some seconds later
d>w write 1
w<>s write 1
w>q msg 1
q>i msg 1
10
link i>w
t #r sees a salary
i #r all words, no rules
i !
t>w req 1
i>w poison 1.2
11 +r
link r>w
r #g HR: Ana and Raj
t #g finds nothing
w #g asks before it shows
t>w req 1
r>w msg 1
i>w msg 0.6
12 +c +h
link w<>c s>h
s #g id, parent, version
r #g one rule for all
d>w write 0.8
t>w req 1.5
w<>c push 1.5
w<>s write 0.6
s>h write 0.5
w>q msg 0.5
q>i msg 0.5
r>w msg 0.6
i>w msg 0.4
`,
  notes: {
    d: 'She writes the guide and repairs it when something is lost.',
    t: 'He edits at the same time as Dara, and he may not see the salary page.',
    w: 'It builds pages, compares version numbers and asks for permission before it shows anything.',
    s: 'One row for each page: id, parent, title and the number of the newest version.',
    c: 'Finished pages, ready to show. A save removes the page from here.',
    r: 'Who may see what. A page without its own rule takes the rule of its parent.',
    q: 'Small jobs that can wait some seconds, such as “page 3 changed”.',
    i: 'A list of words and the pages that contain them. It knows all pages, so results need a filter.',
    h: 'All old versions. Nothing here is changed or deleted by a normal save.',
    pt: 'The top page of the team. It has no parent.',
    po: 'A page with 80 pages inside. To move it, the wiki changes only its parent.',
    pe: 'The new home of On-Call after the move.',
    pg: 'The page of our story. Its id is 3 and never changes.',
    px: 'A page that links to the guide by its id.',
  },
  tips: [
    tip('One guide', 'Clarify', 'Ask if people type live together, or save one after the other.', 'What do you ask before you design a wiki for a company?', 'I\'d ask how many read and write, if they type together live, and who may see what. Live typing costs much more, so I\'d leave it out at first. I\'d check with real edit logs.', 'I store HTML pages in a table.', 'Separates a wiki from a live editor early.'),
    tip('Page tree', 'Whiteboard', 'Draw three rows with id, title and parent. That is the tree.', 'How do you save pages inside pages?', 'I\'d save the id of the parent in each page. To show the path, I read some parents, which costs a few lookups, so I\'d cache the tree. I\'d test a page that is 20 levels deep.', 'I save the full path in each page.', 'A small, stable form that makes moves cheap.'),
    tip('Move', 'Trap', 'Name the ring: a page moved into its own child.', 'A user moves a folder with 80 pages. What does the database do?', 'I\'d change one parent id. Before that, I walk up from the new place to check that the folder is not above itself. Two moves at once can still make a ring, so I\'d lock and test that case.', 'I update the path of all 81 pages.', 'Gives the cheap move and its one danger.'),
    tip('Links', 'Design', 'Say that titles are for people and ids are for links.', 'Someone renames a page. What happens to the links?', 'I\'d store the id in each link, so nothing breaks. Old web addresses need a redirect, which I must keep for a long time. I\'d run a check each week that lists links to missing pages.', 'Users must repair the links by hand.', 'Uses stable names for machines and free names for people.'),
    tip('Lost edit', 'Debug', 'Ask which text the second person had on the screen.', 'A paragraph disappeared, and nobody deleted it. How?', 'I\'d suspect two people with the same page open. The later save wrote old text over the new one. Without history I can\'t prove it, which is a risk, so I\'d reproduce it with two windows.', 'The database lost the write.', 'Finds a logic error and does not blame the storage.'),
    tip('Version check', 'Design', 'Say the save as one sentence: “change version 7, or refuse”.', 'How do you stop two editors from erasing each other?', 'I\'d send the version that the user read and refuse the save if it is old. The user must then merge, which takes effort, but edits rarely meet. I\'d count the refused saves to see if that holds.', 'I lock the page while someone edits it.', 'Avoids locks that stay when a person goes to lunch.'),
    tip('History', 'Trade-off', 'Say what it costs: storage for each version. Text is small.', 'How do you bring back an old text of a page?', 'I\'d keep each version and save the old one again as the newest. It needs more storage, but text is small. For legal deletion I need a way to remove versions, and I\'d test that too.', 'I restore the database backup of last night.', 'Repairs one page without touching the others.'),
    tip('Many readers', 'Scale', 'Do the sum: 200 views, 95% from the cache, 10 builds.', 'The wiki is slow at 200 views a second. What do you do first?', 'I\'d cache finished pages, so only about 10 a second need a build. The risk is an old page after a save, so I remove it from the cache then. I\'d measure the hit rate after a day.', 'I add more database servers.', 'Removes the repeated work before it buys machines.'),
    tip('Search', 'Trade-off', 'Say which delay the user may see: search some seconds, the page none.', 'Must search find a new page at once?', 'I\'d say no. The save returns first, and a job updates the index some seconds later. A stuck queue would make search old, so I\'d alert on the age of the oldest job.', 'I update the index before I answer the save.', 'Keeps the save fast and names the visible price.'),
    tip('Secret found', 'Trap', 'List all places that show text: page, search, preview, email.', 'A user can\'t open a page but sees its title in search. Why?', 'I\'d look at the search path: it reads an index with all words and never asks for rules. More copies of the data mean more leaks. I\'d test each place with a user who has no access.', 'Titles are not secret, so this is fine.', 'Knows that each copy of the data needs the same check.'),
    tip('Filter', 'Design', 'Use one function for the question “may this person see this page?”.', 'How do you keep secret pages out of search results?', 'I\'d put the allowed groups in the index to filter early, and ask the live rule again before I show a result. It costs a check for each result. I\'d test a rule change right after a search.', 'I hide the results in the browser.', 'Fast filter first, exact rule last.'),
    tip('Recap', 'Signal', 'Close with ids, versions and one rule. Then name the two-window test.', 'Summarize your wiki design. What do you test first?', 'I\'d sum it up as pages with a parent id, saves with a version, and one permission rule everywhere. The cost is a merge by hand at times. First I\'d test two saves at once and a search for a secret.', 'It is a text editor with folders.', 'Names the two failures that users would not forgive.'),
  ],
  lens: {
    levels: ['SDE-1', 'SDE-2', 'Senior'],
    ask: 'Design a wiki with a page tree, history and search for a company.',
    twist: 'Two people save the same page, and a secret page appears in search.',
    answer: 'Give each page an id and a parent id. A save names the version that it changes. Keep all versions, cache finished pages, and ask one permission rule for page, cache and search.',
    avoid: '"I save the page text, and the last save wins."',
    sayInstead: '"I\'d refuse a save on an old version and let the user merge. Reads come from a cache. Search is some seconds late and filters by the same rule as the page. I\'d test two editors and a user without access."',
    why: 'Protects both the text and the secrets, and names the delay.',
  },
  start: { after: ['data-modeling', 'caching'], words: [['Page tree', 'pages that lie inside other pages'], ['Version', 'a number that goes up with each save of a page'], ['Redirect', 'an old address that leads to the new one'], ['Index', 'a list of words and the pages that contain them']] },
  check: ['Ana and Raj both read version 4. Ana saves. Then Raj saves and says “this changes version 4”. What must the wiki do?', 'Refuse Raj’s save and show him version 5', 'Take Raj’s text, because it is the newest one', 'Refuse Ana’s save after the fact', 'Save both texts as version 5 of the page', 'Ana’s save made version 5. Raj’s text does not contain her change, so he must merge first.'],
  sources: [['Notion: The data model behind Notion', 'https://www.notion.com/blog/data-model-behind-notion'], ['MediaWiki: Architecture', 'https://www.mediawiki.org/wiki/Manual:MediaWiki_architecture']],
  scenario: ['The menu lost its new prices', 'A restaurant group edits one menu file on the web. The kitchen changes a dish while the office changes prices. The next morning, the prices are the old ones. No error was shown.', 'What do you change?', 5, 'Refuse a save that is based on an old version', 6, 'The kitchen sees that the menu changed, adds its dish to the new text and saves again.', 'Keep a history of all versions', 7, 'The office can find its prices again. But the next lost edit is also silent.', 'Save the menu automatically each minute', 'Now both screens write over each other every minute.', 'A save must say which version it changes. Then nobody erases text that they never saw.'],
};
