// Offline fallback question bank (used when the LLM is unavailable or returns bad JSON).
// points: key ideas a good answer should mention; "a|b" means either wording counts.
const Q = (level, q, points) => ({ level, q, points });

const BANK = {
  JavaScript: [
    Q(1, 'What is a closure in JavaScript and where would you use one?', ['function', 'scope', 'outer|enclosing|lexical', 'example|counter|private']),
    Q(2, 'Explain the event loop and how promises/async-await are scheduled.', ['call stack', 'microtask|promise', 'callback queue|task queue', 'non-blocking|asynchronous']),
  ],
  React: [
    Q(1, 'What is the difference between state and props in React?', ['props', 'state', 'immutable|read-only|read only', 'rerender|re-render']),
    Q(2, 'How would you prevent unnecessary re-renders in a large React app?', ['memo|usememo|usecallback', 'key', 'state colocation|lift|context', 'profil']),
  ],
  'Node.js': [
    Q(1, 'Why is Node.js suitable for I/O-heavy applications?', ['non-blocking|asynchronous', 'event loop', 'single thread|single-threaded', 'i/o']),
    Q(2, 'How do you handle errors and unhandled rejections in a Node.js API?', ['try', 'middleware', 'unhandledrejection|unhandled rejection', 'log']),
  ],
  Express: [
    Q(1, 'What is middleware in Express and how does the order of middleware matter?', ['next', 'request', 'response', 'order|sequence']),
  ],
  MongoDB: [
    Q(1, 'When would you embed documents versus reference them in MongoDB?', ['embed', 'reference', 'one-to-many|one to many|relationship', 'query|read']),
    Q(2, 'How do indexes work in MongoDB and how do you check a query uses one?', ['index', 'explain', 'compound', 'collection scan|collscan|performance']),
  ],
  SQL: [
    Q(1, 'Explain the difference between INNER JOIN and LEFT JOIN.', ['inner', 'left', 'null', 'match|matching']),
    Q(2, 'What is database normalization and when might you denormalize?', ['redundan|duplicate', 'normal form|1nf|2nf|3nf', 'performance|read', 'trade']),
  ],
  'REST API': [
    Q(1, 'What makes an API RESTful? Name common HTTP methods and status codes.', ['get', 'post', 'put|patch', 'status code|200|404|201', 'stateless']),
  ],
  Authentication: [
    Q(2, 'How does JWT-based authentication work and what are its security risks?', ['token', 'sign|signature', 'expire|expiry', 'storage|localstorage|cookie|xss', 'refresh']),
  ],
  Python: [
    Q(1, 'What is the difference between a list and a tuple in Python?', ['mutable', 'immutable', 'tuple', 'list']),
    Q(2, 'Explain Python generators and when you would use them.', ['yield', 'lazy|memory', 'iterator|iterate', 'large|stream']),
  ],
  'Machine Learning': [
    Q(1, 'Explain overfitting and two ways to reduce it.', ['training', 'generaliz', 'regulariz|dropout', 'cross-validation|cross validation|more data']),
    Q(2, 'How do you choose evaluation metrics for an imbalanced classification problem?', ['precision', 'recall', 'f1|auc|roc', 'accuracy']),
  ],
  Docker: [
    Q(1, 'What is the difference between a Docker image and a container?', ['image', 'container', 'layer|template', 'run|instance']),
  ],
  Git: [
    Q(1, 'What is the difference between git merge and git rebase?', ['merge', 'rebase', 'history', 'conflict']),
  ],
  AWS: [
    Q(1, 'Describe how you would host a web application on AWS.', ['ec2|ecs|lambda|elastic beanstalk', 's3', 'load balancer|elb', 'security group|iam|vpc']),
  ],
  'CI/CD': [
    Q(1, 'What is a CI/CD pipeline and what stages would you include?', ['build', 'test', 'deploy', 'automat']),
  ],
  'Test Automation': [
    Q(1, 'How do you decide what to automate and what to test manually?', ['regression', 'repeat', 'manual|exploratory', 'roi|cost|time']),
  ],
  Java: [
    Q(1, 'Explain the difference between an abstract class and an interface in Java.', ['abstract', 'interface', 'multiple inheritance|implements', 'method']),
  ],
};

const GENERIC_TECH = [
  Q(1, 'Walk me through a technical project you built end to end. What was your role and what tradeoffs did you make?', ['project', 'role|i built|i implemented', 'tradeoff|trade-off|decision', 'result|outcome|deployed']),
  Q(2, 'How do you debug a problem in production that you cannot reproduce locally?', ['log', 'monitor|metric', 'reproduce|isolate|hypothes', 'rollback|fix']),
];

const BEHAVIORAL = [
  Q(1, 'Tell me about a time you had a disagreement with a teammate. How did you resolve it?', ['situation|when', 'listen|understand', 'resolve|compromise|agree', 'result|outcome|learn']),
  Q(1, 'Describe a time you had to learn a new technology quickly.', ['learn', 'resource|documentation|tutorial|course', 'apply|project|built', 'result|outcome|deliver']),
  Q(1, 'Tell me about a deadline you were at risk of missing. What did you do?', ['priorit', 'communicat', 'scope|plan', 'result|outcome|deliver']),
  Q(2, 'Describe a failure or mistake and what you changed afterwards.', ['mistake|failure|failed', 'own|responsib', 'change|learn|improv', 'result|outcome|prevent']),
];

module.exports = { BANK, GENERIC_TECH, BEHAVIORAL };
