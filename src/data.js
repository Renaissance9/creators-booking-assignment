export const DEMO_EMAIL = "aanya@example.com";
export const DEMO_PASSWORD = "Demo1234!";
export const DEMO_CODE = "123456";
export const defaultProfile = {
  firstName: "Aanya",
  lastName: "Kapoor",
  username: "aanya",
  email: DEMO_EMAIL,
  photo: "",
};
export const dayNames = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
export const initialHours = [
  {
    enabled: true,
    slots: [
      ["10:00", "13:00"],
      ["15:00", "18:00"],
    ],
  },
  {
    enabled: true,
    slots: [
      ["10:00", "13:00"],
      ["14:00", "18:00"],
    ],
  },
  { enabled: true, slots: [["10:00", "17:00"]] },
  {
    enabled: true,
    slots: [
      ["11:00", "13:00"],
      ["14:00", "18:00"],
    ],
  },
  { enabled: true, slots: [["10:00", "16:00"]] },
  { enabled: true, slots: [["11:00", "14:00"]] },
  { enabled: false, slots: [["10:00", "17:00"]] },
];
export const defaults = {
  timezone: "Asia/Kolkata (IST)",
  hours: initialHours,
  blocked: [
    {
      id: "travel",
      start: "2026-10-15",
      end: "2026-10-18",
      reason: "Travelling",
    },
  ],
  break: "15 min",
  notice: "24 hours",
  advance: "30 days ahead",
  barter: true,
  video: "1500",
  voice: "800",
};
export const initialRequests = [
  {
    id: "priya",
    name: "Priya Sharma",
    handle: "@priya.wellness",
    kind: "Video",
    duration: 30,
    amount: 1500,
    date: "Thu, Oct 8",
    time: "4:00 – 4:30 PM",
    day: 8,
    weekday: "THU",
    tag: "First-time booking",
    deadline: "22h",
    message:
      "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
    category: "Fans",
  },
  {
    id: "rohan",
    name: "Rohan Mehta",
    handle: "@rohan.lifts",
    kind: "Voice",
    duration: 15,
    amount: 800,
    date: "Fri, Oct 9",
    time: "11:00 – 11:15 AM",
    day: 9,
    weekday: "FRI",
    tag: "Booked 2 calls before",
    deadline: "40h",
    message: "Quick fitness Q&A, following up on your last reel.",
    category: "Fans",
  },
  {
    id: "zomato",
    name: "Zomato",
    handle: "@zomato",
    kind: "Video",
    duration: 30,
    amount: 2500,
    date: "Mon, Oct 12",
    time: "2:00 – 2:30 PM",
    day: 12,
    weekday: "MON",
    tag: "Brand collaboration",
    deadline: "27h",
    message: "Let’s discuss an upcoming creator campaign.",
    category: "Brands",
  },
];
export const initialUpcoming = [
  {
    id: "kabir",
    name: "Kabir Singh",
    handle: "@kabir.s",
    kind: "Video",
    duration: 30,
    amount: 1500,
    date: "Today",
    time: "4:00 – 4:30 PM",
    day: 5,
    weekday: "TODAY",
    tag: "Confirmed",
    category: "Fans",
    next: true,
  },
  {
    id: "ananya",
    name: "Ananya Rao",
    kind: "Voice",
    duration: 15,
    amount: 800,
    date: "Wed, Oct 7",
    time: "6:00 – 6:15 PM",
    day: 7,
    weekday: "WED",
    tag: "Confirmed",
    category: "Fans",
  },
  {
    id: "meera",
    name: "Meera Iyer",
    kind: "Video",
    duration: 30,
    amount: 1500,
    date: "Sat, Oct 10",
    time: "12:00 – 12:30 PM",
    day: 10,
    weekday: "SAT",
    tag: "Confirmed",
    category: "Fans",
  },
];
export const pastCalls = [
  {
    id: "past1",
    name: "Neha Patel",
    kind: "Video",
    duration: 30,
    amount: 1500,
    date: "Fri, Oct 2",
    time: "3:00 – 3:30 PM",
    day: 2,
    weekday: "FRI",
    tag: "Completed",
    category: "Fans",
  },
  {
    id: "past2",
    name: "Arjun Das",
    kind: "Voice",
    duration: 15,
    amount: 800,
    date: "Wed, Sep 30",
    time: "12:00 – 12:15 PM",
    day: 30,
    weekday: "WED",
    tag: "Completed",
    category: "Fans",
  },
];
export const currency = (v) => "₹" + Number(v).toLocaleString("en-IN");
export const emailValid = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
export const phoneValid = (v) => /^[6-9]\d{9}$/.test(v.replace(/\D/g, ""));
export const usernameValid = (v) => /^[a-z0-9_]{3,24}$/.test(v);
export const toMinutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};
export const clock = (time) => {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};
export function rangeLabel([start, end]) {
  const a = clock(start),
    b = clock(end);
  return a.slice(-2) === b.slice(-2)
    ? `${a.slice(0, -3)} – ${b}`
    : `${a} – ${b}`;
}
export function validHours(hours) {
  for (let i = 0; i < hours.length; i++) {
    if (!hours[i].enabled) continue;
    const sorted = [...hours[i].slots].sort((a, b) => a[0].localeCompare(b[0]));
    if (!sorted.length)
      return `Add at least one time range for ${dayNames[i]}.`;
    for (let j = 0; j < sorted.length; j++) {
      if (toMinutes(sorted[j][0]) >= toMinutes(sorted[j][1]))
        return `${dayNames[i]}: end time must be after start time.`;
      if (j && toMinutes(sorted[j][0]) < toMinutes(sorted[j - 1][1]))
        return `${dayNames[i]}: time ranges cannot overlap.`;
    }
  }
  return "";
}
