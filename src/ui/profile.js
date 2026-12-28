// Facts that change with time, shared by the page and the terminal.
// Month and year are enough for the age, so no day of birth is published.
const BIRTH_YEAR = 2008;
const BIRTH_MONTH = 4; // April

// Keep in step with the Tech Explorer lists in index.html
export const SKILLS = {
  arsenal: ["HTML", "CSS", "JavaScript", "Python", "Git", "GitHub", "Node.js", "VS Code", "Cloudflare", "Photoshop", "Premiere Pro"],
  exploring: ["AI", "Science", "Linux", "UI/UX Design", "TypeScript", "Video Editing", "System Customization"],
};

export function getAge(now = new Date()) {
  const hadBirthday = now.getMonth() + 1 >= BIRTH_MONTH;
  return now.getFullYear() - BIRTH_YEAR - (hadBirthday ? 0 : 1);
}

export const getYear = () => new Date().getFullYear();

// 8, 11, 18 and the eighties start with a vowel sound: "an 18-year-old"
export const articleFor = (n) => (/^(8|11$|18$)/.test(String(n)) ? "an" : "a");
