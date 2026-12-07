import week1Module1 from "../videos/Week 1 Module 1.mp4";
import week1Module2 from "../videos/Week 1 Module 2.mp4";
import week2Module1 from "../videos/Week 2 Module 1.mp4";
import week2Module2 from "../videos/Week 2 Module 2.mp4";
import week3Module1 from "../videos/Week 3 Module 1.mp4";
import week3Module2 from "../videos/Week 3 Module 2.mp4";
import week4Module1 from "../videos/Week 4 Module 1.mp4";
import week4Module2 from "../videos/Week 4 Module 2.mp4";
import week5Module1 from "../videos/Week 5 Module 1.mp4";
import week6Module1 from "../videos/Week 6 Module 1.mp4";
import week6Module2 from "../videos/Week 6 Module 2.mp4";

const lesson = (weekNumber, moduleNumber, src, poster = `/slide${weekNumber}.jpg`) => ({
  id: `week-${weekNumber}-module-${moduleNumber}`,
  title: `Module ${moduleNumber}`,
  src,
  poster,
});

export const courseVideos = {
  1: [
    lesson(1, 1, week1Module1, "/week1-video-thumbnail.jpg"),
    lesson(1, 2, week1Module2, "/week1-video-thumbnail.jpg"),
  ],
  2: [lesson(2, 1, week2Module1), lesson(2, 2, week2Module2)],
  3: [lesson(3, 1, week3Module1), lesson(3, 2, week3Module2)],
  4: [lesson(4, 1, week4Module1), lesson(4, 2, week4Module2)],
  5: [lesson(5, 1, week5Module1)],
  6: [lesson(6, 1, week6Module1), lesson(6, 2, week6Module2)],
};
