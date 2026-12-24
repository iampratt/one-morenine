// The page /interview/questions. "hard" is the part that decides the interview.
// "missing" marks a question that the lesson answers only in part.
const q = (lesson, ask, hard, mock) => ({ lesson, ask, hard, mock });
const part = (lesson, ask, hard, missing, mock) => ({ lesson, ask, hard, missing, mock });

export const QUESTIONS = [
  { topic: 'Storage and files', items: [
    q('design-url-shortener', 'Design a service that makes long links short.', 'Two links must never get the same code, and each click must be fast.', 'mock-url-shortener'),
    q('design-dropbox', 'Design a folder that is the same on all your devices.', 'One changed word must not send the whole file again.'),
    q('files', 'Design a store for billions of photos.', 'The photo and its details live in different places, and an upload can stop halfway.'),
    q('design-key-value-store', 'Design a key-value store that accepts writes when servers fail.', 'Copies can disagree. You must find the old copy and repair it.'),
    part('design-collab-docs', 'Design a wiki with pages that a team writes together.', 'Two people change the same line at the same time.', 'the tree of pages, search and the page history', 'mock-local-first-docs'),
  ] },
  { topic: 'Feeds and media', items: [
    q('design-news-feed', 'Design a timeline of short posts from people you follow.', 'One star with millions of followers makes each post very expensive.', 'mock-news-feed'),
    q('design-news-feed', 'Design a home feed that puts the best posts first.', 'You prepare the feed early, but the order must still be fresh.', 'mock-news-feed'),
    q('design-instagram', 'Design an app to share photos with followers.', 'A small number of photos get most of the views.'),
    q('design-youtube', 'Design a video service for slow and fast networks.', 'One upload must become many sizes, and the player must change size without a stop.'),
    q('design-live-comments', 'Design live comments for a video with a million viewers.', 'One comment becomes a million messages. Nobody can read them all.'),
  ] },
  { topic: 'Messages and alerts', items: [
    q('design-chat', 'Design a chat app for two people and for groups.', 'A message must arrive once and in order, also when the phone was off.', 'mock-chat'),
    q('design-notifications', 'Design a service that sends push, email and SMS.', 'A login code must not wait behind a million advertisements.'),
    q('design-price-alerts', 'Design alerts that tell a user when a price goes below a limit.', 'Each new price must read only a few of the millions of rules, and send one message.'),
    q('design-message-queue', 'Design a message queue that many services read from.', 'The broker says “saved”. It must stay true when that server dies.'),
  ] },
  { topic: 'Search, counts and lists', items: [
    q('design-autocomplete', 'Design a search box that suggests words while you type.', 'Each letter is a request, and the answer must come before the next letter.'),
    q('design-web-crawler', 'Design a program that visits and saves the pages of the web.', 'It must not visit a page two times or attack a small site.'),
    q('design-top-k', 'Design a list of the 10 most played songs of the last hour.', 'You cannot count all plays again for each visitor.'),
    q('design-top-k', 'Design a “trending now” list with counters on many servers.', 'A song can be third on each server and still be the first in total.'),
    q('design-live-counters', 'Design a like button for a very popular post.', 'Thousands of likes want to change the same number in the same second.'),
    q('design-live-counters', 'Show how many people watch a live stream at this moment.', 'A phone that loses its signal never says goodbye.'),
    q('design-live-counters', 'Count the different visitors of a page with very little memory.', 'A list of all visitors is too large, so you accept a small error.'),
  ] },
  { topic: 'Bookings and money', items: [
    q('design-hotel-booking', 'Design a hotel booking site.', 'A stay is many nights, and the last room must be sold one time only.', 'mock-ticketing'),
    q('design-calendar', 'Design a calendar with meetings that repeat.', 'The clock change moves a meeting that you saved in the wrong way.'),
    q('design-calendar', 'Find a time when ten people are all free.', 'You must join many busy blocks, and two people can book at the same moment.'),
    q('design-payments', 'Design a service that takes card payments.', 'A timeout does not tell you if the customer has paid.', 'mock-payments'),
  ] },
  { topic: 'Maps and rides', items: [
    q('design-uber', 'Design the part of a ride app that finds a driver.', 'Drivers move all the time, and one driver must not get two riders.', 'mock-uber'),
    part('design-uber', 'Raise the price of a ride when many people want one.', 'The price must follow the demand in each small area.', 'how to count the demand, and how long a rider can keep a price', 'mock-uber'),
    part('design-uber', 'Show the rider where the driver is and when they arrive.', 'The position is new every few seconds, but networks are bad.', 'how the new position goes to the rider during the trip', 'mock-uber'),
    q('design-nearby-places', 'Find good restaurants near a person.', 'A normal index sorts one number, but a place on a map has two.'),
    part('design-nearby-places', 'Show which of your friends are near you now.', 'Both people move, so a stored answer is old at once.', 'people who move. The lesson finds places that stay where they are'),
  ] },
  { topic: 'Keep systems healthy', items: [
    q('design-rate-limiter', 'Limit how many requests each client can send.', 'Many servers must agree on one count without a slow check.', 'mock-rate-limiter'),
    q('design-job-scheduler', 'Design a system that runs jobs at a set time.', 'A worker can die in the middle of a job, and a job must not run two times.'),
    q('design-observability-platform', 'Design a store for logs and metrics.', 'One customer with too many labels can fill the store.', 'mock-observability'),
    q('observability', 'Follow one slow request through 20 services.', 'You cannot keep the trace of each request, so you must choose.', 'mock-observability'),
    q('authentication', 'Design the login of an app.', 'A stolen password list must not open your accounts.'),
    part('design-observability-platform', 'Collect metrics from thousands of servers.', 'The collector must know which servers exist.', 'the program on each server, and how old data becomes smaller', 'mock-observability'),
    part('service-discovery', 'Find out which servers in a large group are dead.', 'A slow server and a dead server look the same.', 'one full design for thousands of servers, and who watches the watcher'),
  ] },
];
