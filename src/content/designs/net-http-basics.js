import { bars, card, recap, seq, step, table, tip } from './helpers.js';

const m = (httpPaid, httpBytes) => ({ httpPaid, httpBytes });
export default {
  lesson: {
    title: 'HTTP: Methods, Codes, Cookies',
    summary: 'Buy one theatre ticket and learn what a request says, what the codes mean, and how nobody pays twice.',
    level: 'beginner',
    metrics: ['httpPaid', 'httpBytes'],
    legend: [['req', 'request'], ['res', 'answer'], ['write', 'saved'], ['poison', 'unwanted action'], ['kill', 'lost answer']],
    goals: [
      { text: 'Read the parts of a request and an answer', step: 1 },
      { text: 'Choose the right method for an action', step: 4 },
      { text: 'Say who must act on a 4xx and a 5xx code', step: 5 },
      { text: 'Protect a login cookie', step: 7 },
      { text: 'Calculate what an ETag saves', step: 8 },
      { text: 'Make a payment safe to send twice', step: 10 },
    ],
    steps: [
      step('One ticket', 'setup', 'A ticket for Friday evening',
        ['Sofia runs the web page of a small theatre in Lisbon. A customer, Rui, opens it, signs in, picks seat 12 and pays. All of that is a talk between his browser and her server.', 'They use the same language as every web page: <b>HTTP</b>. Its rules are short. But if you ignore them, Rui loses his seat or pays twice.'],
        m('—', '—'), card('The talk', ['show me the play', 'this is me', 'I want seat 12', '! here is my money, once'])),
      step('Two letters', 'technique', 'One question, one answer',
        ['The browser sends a <b>request</b>. It has a method, which is a verb, and a path. Then come some lines with details, the headers. At times a body follows, such as a form.', 'The server sends a <b>response</b>: a number that says how it went, headers, and a body. The header “Content-Type” says what the body is: a page, a picture or data.'],
        m('—', '200,000 bytes'), card('Request and response', ['GET /plays/7', 'Accept-Language: pt', '# and back:', '200 OK', 'Content-Type: text/html', '= the page of the play'])),
      step('Verbs', 'technique', 'Four verbs do most of the work',
        ['<b>GET</b> reads something and changes nothing. <b>POST</b> gives the server something to work on, such as an order. <b>PUT</b> says: from now on, this is the content. <b>DELETE</b> removes it.', 'The verb is a promise. A browser, a search engine or a cache sees only the verb. It trusts that a GET does no harm.'],
        m('—', '200,000 bytes'), table('What the verb promises', ['changes?', 'send again?'], [['GET', 'good:no', 'good:safe'], ['PUT', 'yes', 'good:same result'], ['DELETE', 'yes', 'good:same result'], ['POST', 'yes', 'bad:maybe twice']])),
      step('Bad link', 'problem', 'A preview cancels the booking',
        ['Sofia’s first version has a link in the email: “Cancel my booking”. Behind it is a GET on /cancel/12. Rui sends the email to a friend in a chat.', 'The chat program opens each link to show a small picture of the page. It thinks that a GET is harmless. The server cancels the seat. Nobody clicked. On Friday, another person sits on seat 12.'],
        m('—', '200,000 bytes'), seq('Nobody clicked', ['Rui', 'Chat program', 'Server'], ['0>1 blue email with a link', '1>2 red GET /cancel/12', '2>1 red cancelled'])),
      step('Right verb', 'solution', 'A GET only shows, a button acts',
        ['Now the link opens a page: “Do you want to cancel seat 12?” That is a true GET. On the page is a button, and it sends a DELETE.', 'A chat program shows links, but it does not press buttons. The server also checks that the request comes from its own page. The rule is simple: what changes something is never a GET.'],
        m('—', '200,000 bytes'), table('Cancel seat 12', ['verb', 'effect'], [['Open the link', 'GET', 'good:shows a question'], ['Preview in the chat', 'GET', 'good:shows a question'], ['Press the button', 'DELETE', 'good:cancels']])),
      step('Codes', 'technique', 'The first digit says whose turn it is',
        ['Each answer has a number. With <b>2</b>, it went well. With <b>3</b>, look at another place or in your own copy. With <b>4</b>, the request was wrong, so change it. With <b>5</b>, the server failed, and later it may work.', 'Do not answer “200 OK” with an error text inside. Programs read the number and would think that all is fine.'],
        m('—', '200,000 bytes'), table('Some codes at the theatre', ['means', 'who acts?'], [['200', 'here it is', 'nobody'], ['404', 'no such play', 'the caller'], ['409', 'seat is taken', 'the caller'], ['429', 'too many requests', 'wait'], ['503', 'server is busy', 'Sofia']])),
      step('Who are you', 'problem', 'The server forgets you at once',
        ['Rui signs in, and the server says yes. Then he opens the page with his tickets. The server asks: “Who are you?” HTTP has no memory. Each request stands alone.', 'So the server gives him a small text to keep, a <b>cookie</b>. The browser sends it with each request. Without it, the answer is 401: please sign in. If Rui opens the page of the staff, he gets 403: I know you, but no.'],
        m('—', '200,000 bytes'), table('401 or 403?', ['cookie', 'answer'], [['Rui, not signed in', 'bad:none', 'warn:401 sign in'], ['Rui, own tickets', 'good:yes', 'good:200'], ['Rui, staff page', 'good:yes', 'bad:403 no']])),
      step('Cookie', 'solution', 'Protect the cookie with three words',
        ['Who has the cookie is Rui, at least for the server. So it needs protection. <b>HttpOnly</b>: scripts on the page cannot read it. <b>Secure</b>: it goes only over an encrypted connection.', '<b>SameSite</b>: it does not go along when another web site sends a request. The cookie itself holds only a long random number. The server keeps what belongs to it.'],
        m('—', '200,000 bytes'), card('Set-Cookie', ['id=9f3c…long random text', 'HttpOnly: no script reads it', 'Secure: only over HTTPS', 'SameSite=Lax: not from other sites']),
        ['warn', 'HttpOnly does not encrypt anything. A bad script on the page can still send requests as Rui.']),
      step('No change', 'technique', '“Nothing new” costs 300 bytes',
        ['The page of the play has 200,000 bytes. Rui opens it again. Must it travel again? The server gave it a short mark, an <b>ETag</b>, that changes when the page changes.', 'The browser asks: “Do you have something newer than v7?” If not, the answer is 304 without a body, about 300 bytes. For 1,000 repeat visits, that is 0.3 MB in place of 200 MB.'],
        m('—', '300 bytes'), bars('Bytes for 1,000 repeat visits', [['Without ETag', 1, '200 MB', 'red'], ['With ETag', 0.01, '0.3 MB', 'green']])),
      step('Paid twice', 'problem', 'Rui pays twice',
        ['Rui presses “Pay”. The server takes 20 euros and saves the ticket. But the answer gets lost, because his train goes into a tunnel. His browser shows: “No answer.”', 'Did it work? He cannot know. He presses “Pay” again. That is a second POST, and the server does what it is told. Rui has paid 40 euros for one seat.'],
        m('40 euros', '300 bytes'), seq('The lost answer', ['Rui', 'Server'], ['0>1 blue POST pay 20', '1>0~ red 200 OK, lost', '0>1 blue POST pay 20', '1>0 red 200 OK: 40 in total'])),
      step('Same key', 'solution', 'Give the payment a number',
        ['A PUT or a DELETE may arrive twice with the same result. Such a request is <b>idempotent</b>. A POST is not. So the page gives the payment a number, before Rui presses the button: key 5510.', 'The server saves the key together with the payment. When key 5510 comes again, it takes no money. It sends the first answer once more.'],
        m('20 euros', '300 bytes'), seq('The same key', ['Rui', 'Server'], ['0>1 blue pay 20, key 5510', '1>0~ red 200 OK, lost', '0>1 blue pay 20, key 5510', '1>0 green 200 OK: already paid']),
        ['tip', 'Make the key when the page opens, not when the button is pressed. If not, each press gets a new key.']),
      recap([['The verb is a promise.', 'GET only reads. What changes something is POST, PUT or DELETE.'], ['The first digit tells who acts.', '4 means the caller, 5 means the server.'], ['Answers get lost.', 'Give each payment a key, so a second try does no harm.']],
        'Use these rules for each web page and each API. The newer versions, HTTP/2 and HTTP/3, send the same methods and codes faster.', m('20 euros', '300 bytes')),
    ],
  },
  story: `
u p 0,1.2 Rui
s b 2,1.2 blue server Theatre Server
d d 3.7,1.2 database Bookings
c b 2,-0.3 orange message Chat Program|opens each link
k b 0,-0.4 yellow key Cookie|9f3c…
g b 3.7,-0.3 purple shield Sign-In Check|who? may they?
e b 2,2.7 green file Page v7|200,000 bytes
y d 3.7,2.7 key Paid Keys
links u<>s s<>d
1 +u +s +d
u #b wants seat 12
s #b speaks HTTP
u<>s req 1
2
u #b GET /plays/7
s #g 200 OK
u<>s req 1
s<>d req 0.6
3
u #b GET, POST, PUT…
s #b trusts the verb
u<>s req 1.2
s<>d write 0.8
4 +c
link u>c c>s
c #r GET /cancel/12
d #r seat 12 is free
u>c req 0.8
c>s poison 1
s<>d write 0.8
5
c #g sees only a question
u #b button: DELETE
d #g seat 12: Rui
c>s req 0.6
u<>s req 1
s<>d write 0.5
6 -c
cut u>c c>s
s #b 200, 404, 409, 503
u #b reads the number
u<>s req 1.4
s<>d req 0.8
7 +g
link g<>s
u #a no cookie: 401
g #r staff page: 403
s #b remembers nothing
u<>s req 1.2
g<>s req 0.8
8 +k
link u..k
k #g HttpOnly, Secure
g #g knows Rui
u<>s req 1.2
g<>s req 0.8
9 +e -g -k
cut g>s u>k
link s<>e
e #g not changed
u #g 304: my copy is good
u<>s res 1.6
s<>e req 0.6
10
u #r no answer: pay again
d #r 40 euros
u<>s write 1
u<>s kill 0.8
s<>d write 1
11 -e +y
cut s>e
link s<>y
u #b key 5510
y #g 5510: done
d #g 20 euros
u<>s write 1
s<>y write 1
s<>d write 0.5
12 +g +e
link g<>s s<>e
u #b verb + path
s #g honest codes
y #g no double payment
e #g 304 saves bytes
u<>s req 1.4
g<>s req 0.6
s<>d write 0.6
s<>e req 0.6
s<>y write 0.5
`,
  notes: {
    u: 'A customer with a browser. The browser sends each request and keeps the cookie.',
    s: 'It reads the verb and the path, does the work and answers with a number and a body.',
    d: 'The list of seats, bookings and payments.',
    c: 'A program that opens links to show a preview. It trusts that a GET does no harm.',
    k: 'A small text that the browser sends with each request, so the server knows who asks.',
    g: 'It asks two things: who are you, and may you do this?',
    e: 'The page of the play with a mark for its version. If the mark is the same, no body travels.',
    y: 'The numbers of finished payments. A number that is here already is not paid again.',
  },
  tips: [
    tip('One ticket', 'Clarify', 'Ask which actions change something and which only show.', 'You design a page that sells tickets. What do you write down first?', 'I\'d list the actions and mark those that change data: book, pay, cancel. Those can hurt when they run twice. For each I\'d plan a test with a lost answer.', 'I choose the web framework.', 'Finds the dangerous requests before any code.'),
    tip('Two letters', 'Whiteboard', 'Write a real request with three lines and its answer.', 'What is inside an HTTP request?', 'I\'d show a verb, a path, headers and at times a body. The answer has a code, headers and a body. A wrong Content-Type can break a page or open a hole, so I\'d look at it in the browser tools.', 'The address of the page.', 'Simple parts, shown with an example.'),
    tip('Verbs', 'Trap', 'Do not say “POST creates and PUT updates”. Say what may be sent again.', 'What is the difference between POST and PUT?', 'I\'d say PUT sets the content at an address, so a second PUT changes nothing more. POST gives work to the server, and twice can mean two orders. I\'d test each by sending it two times.', 'POST is for create, and PUT is for update.', 'The difference that matters is the second try.'),
    tip('Bad link', 'Debug', 'Look for the program name in the log. A preview does not hide.', 'Bookings disappear, and customers say that they did nothing. Where do you look?', 'I\'d search the log for GET requests that change data. Chat previews, search engines and browsers open links on their own. I\'d paste the link in a chat and watch the server.', 'Somebody has stolen their password.', 'Knows that machines open links too.'),
    tip('Right verb', 'Design', 'Say the rule in one sentence: what changes something is never a GET.', 'How do you put a cancel link in an email?', 'I\'d let the link open a page with a question and act only on a button. It costs the customer one more click. The button request needs a check for its origin, and I\'d test it from another site.', 'I add a long secret to the GET link.', 'A secret link is still opened by a preview.'),
    tip('Codes', 'Trap', 'Ask who must act after the error: the caller or the server team.', 'Which code do you send when the seat is already taken?', 'I\'d send 409, because the request conflicts with the present state. A 500 would call our team at night for nothing. I\'d check that alarms count only 5xx codes.', '200 with a text that says “error”.', 'Codes steer retries and alarms, not only people.'),
    tip('Who are you', 'Whiteboard', 'Two questions, two codes: who are you, 401; may you, 403.', 'What is the difference between 401 and 403?', 'I\'d say with 401 a sign-in can help, and with 403 it can\'t. For secret pages I may answer 404, so nobody learns that they exist. That makes support harder, so I\'d log the true reason.', 'Both mean that access is denied.', 'Separates identity from permission.'),
    tip('Cookie', 'Design', 'Name the three words and one attack for each.', 'How do you protect a login cookie?', 'I\'d set HttpOnly, Secure and SameSite, and store only a random number. A bad script can still act as the user, so I\'d also stop such scripts. I\'d try to read the cookie from the console as a test.', 'I encrypt the user name in the cookie.', 'Knows what each word stops and what it does not.'),
    tip('No change', 'Scale', 'Do the sum with 1,000 visits: 200 MB or 0.3 MB.', 'How can a repeat visit cost less?', 'I\'d send an ETag. The browser asks with it, and 304 means that its copy is good. It still costs one trip, so for files that never change I\'d use a long cache time. I\'d measure the share of 304.', 'I make the page smaller.', 'Saves bytes and names the trip that stays.'),
    tip('Paid twice', 'Debug', 'Ask what the customer saw. No answer is not the same as no payment.', 'A customer paid twice for one seat. How could it happen?', 'I\'d suspect a lost answer and a second try. The first payment worked, but nobody told the browser. To block the button helps little. I\'d cut the network after the server has saved, and look.', 'The customer clicked too fast.', 'Sees that the caller cannot know what happened.'),
    tip('Same key', 'Design', 'Say when the key is made: before the first press.', 'How do you make a payment safe to repeat?', 'I\'d send a key that is the same for each try. The server saves key and payment in one step. The keys need space, so I\'d delete them after some days. I\'d test two equal requests at the same moment.', 'I disable the button after the first click.', 'Works for lost answers, not only for fast fingers.'),
    tip('Recap', 'Signal', 'Finish with the second try. It shows that you know real networks.', 'What must each developer know about HTTP?', 'I\'d name honest verbs, honest codes and requests that survive a second try. Keys and checks cost some work. My first test is always the same: cut the line after the save and press again.', 'GET is for pages and POST is for forms.', 'Joins the rules to one real failure.'),
  ],
  lens: {
    levels: ['Junior', 'SDE-1', 'SDE-2'],
    ask: 'Explain HTTP methods and codes with a page that sells tickets.',
    twist: 'The answer to a payment gets lost, and the customer presses the button again.',
    answer: 'GET only reads. POST, PUT and DELETE change things. 4xx means the caller must act, 5xx the server. A payment carries a key, so a second try gives the first answer.',
    avoid: '"GET gets data, POST sends data."',
    sayInstead: '"I\'d ask for each request what happens when it arrives twice. PUT and DELETE are fine. A POST for money needs a key. That key must be stored for some days. I\'d cut the network after the save to test it."',
    why: 'Uses the rules of HTTP to prevent a real loss.',
  },
  start: { after: ['request-lifecycle', 'net-layers'], words: [['Method', 'the verb of a request, such as GET'], ['Header', 'a line with a detail about the request or answer'], ['Cookie', 'a small text that the browser keeps and sends back'], ['Idempotent', 'a second try gives the same result as one']] },
  check: ['A browser sends a DELETE for booking 12 and gets no answer. It sends the same DELETE again. What is the result?', 'Booking 12 is gone, as after one try', 'Two different bookings are gone', 'The server must answer with code 500', 'Booking 12 comes back after the second try', 'DELETE is idempotent. The second try may get a 404, but the state is the same: booking 12 is gone.'],
  sources: [['MDN: An overview of HTTP', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview'], ['RFC 9110: HTTP semantics', 'https://www.rfc-editor.org/rfc/rfc9110']],
  scenario: ['The pizza arrives twice', 'A pizza app sends each order with POST. On weak networks, the app gets no answer and tries again by itself. Some families get two or three pizzas and must pay for all.', 'What do you change?', 10, 'Send an order number that stays the same for each try', 11, 'The server knows the number, bakes one pizza and sends the first answer again.', 'Send the order with GET', 4, 'Now previews and caches can order pizza too, and a second try still counts twice.', 'Never try again', 10, 'Nobody gets two pizzas. But when the first request is lost, nobody gets one.', 'A lost answer is normal. Make the second try harmless.'],
};
