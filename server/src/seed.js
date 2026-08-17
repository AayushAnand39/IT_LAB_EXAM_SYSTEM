require("dotenv").config();
const connectDB = require("./config/db");
const User = require("./models/User");
const Exam = require("./models/Exam");
const Submission = require("./models/Submission");

const questions = [
  [
    "Which data structure follows LIFO?",
    ["Queue", "Stack", "Tree", "Graph"],
    1,
  ],
  ["Binary search complexity?", ["O(1)", "O(n)", "O(log n)", "O(n log n)"], 2],
  ["Secure web protocol?", ["FTP", "SMTP", "HTTP", "HTTPS"], 3],
  [
    "Hiding internal details is?",
    ["Inheritance", "Encapsulation", "Polymorphism", "Overloading"],
    1,
  ],
  [
    "Normal form removing partial dependency?",
    ["1NF", "2NF", "3NF", "BCNF"],
    1,
  ],
  [
    "CSS stands for?",
    [
      "Computer Style Sheets",
      "Creative Style System",
      "Cascading Style Sheets",
      "Colorful Style Syntax",
    ],
    2,
  ],
  ["Array transformation method?", ["filter", "map", "find", "some"], 1],
  ["MongoDB document format?", ["CSV", "BSON", "XML", "YAML"], 1],
  ["Not-found HTTP status?", ["200", "201", "401", "404"], 3],
  ["React state hook?", ["useEffect", "useMemo", "useState", "useRef"], 2],
].map(([text, options, correctOption]) => ({
  text,
  options,
  correctOption,
  marks: 1,
}));

async function seed() {
  await connectDB();
  await Promise.all([
    User.deleteMany({}),
    Exam.deleteMany({}),
    Submission.deleteMany({}),
  ]);
  const [admin, examiner] = await User.create([
    {
      name: "Admin User",
      email: "admin@examflow.dev",
      password: "Admin123!",
      role: "admin",
    },
    {
      name: "Examiner User",
      email: "examiner@examflow.dev",
      password: "Examiner123!",
      role: "examiner",
    },
    {
      name: "Student User",
      email: "student@examflow.dev",
      password: "Student123!",
      role: "student",
    },
  ]);
  await Exam.create({
    title: "Computer Science Fundamentals",
    subject: "Computer Science",
    scheduledAt: new Date(Date.now() - 60000),
    durationMinutes: 10,
    questions,
    status: "published",
    createdBy: examiner._id,
  });
  console.log(
    "Seed complete. Demo credentials are listed in the project README.",
  );
  process.exit(0);
}
seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
