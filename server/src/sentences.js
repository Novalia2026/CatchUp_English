// Kalimat latihan speaking dan listening, dibagi tiga tingkat.
const raw = [
  [1, 'I like to read books.'],
  [1, 'My name is Nova.'],
  [1, 'The weather is nice today.'],
  [1, 'She goes to school by bus.'],
  [1, 'Where is the library?'],
  [1, 'Please open the window.'],
  [1, 'We have lunch at noon.'],
  [1, 'He is my best friend.'],
  [2, 'I usually study English after dinner.'],
  [2, 'Could you tell me how to get to the station?'],
  [2, 'My sister works at a software company in Jakarta.'],
  [2, 'We are going to visit our grandparents next weekend.'],
  [2, 'The meeting was moved to Thursday afternoon.'],
  [2, 'I would like a cup of tea without sugar.'],
  [2, 'She has been learning to code for two years.'],
  [2, 'Please send me the file before noon.'],
  [3, 'Although it was raining, they decided to continue the trip.'],
  [3, 'If I had more free time, I would practice speaking every day.'],
  [3, 'The new feature will be released after the testing is finished.'],
  [3, 'Learning a language requires patience, practice, and a lot of curiosity.'],
  [3, 'He asked whether the assignment could be submitted a day later.'],
  [3, 'The students who attend the workshop will receive a certificate.'],
  [3, 'Technology has changed the way people communicate with each other.'],
  [3, 'I have never thought that learning online could be this flexible.'],
];

const sentences = raw.map((r, i) => ({ id: i + 1, level: r[0], text: r[1] }));
module.exports = { sentences };
