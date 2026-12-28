// Visitor's local date and time when the page loads, as YYYY-MM-DD HH:MM:SS
const now = new Date();
const pad = (n) => String(n).padStart(2, '0');

const currentDateTime =
  `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ` +
  `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

export default currentDateTime;
