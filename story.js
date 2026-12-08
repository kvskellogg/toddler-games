// Story mode: short, active stories for each character.
//
// A story is a list of beats. Each beat is told (by the Gemini coach in its own words, or read out by
// the phone's voice), then the game waits for the child to do the action before going on:
//   jump (do: n jumps) · catch (treats pop up; catch n) · reach (both hands up high) · squat (bend down low)
// A beat with no action just moves on after it is told.

export const STORIES = {
  krishna: {
    title: "Little Krishna and the butter pot",
    beats: [
      { say: "Once upon a time, in a little village called Gokul, there lived a little blue boy named Krishna." },
      { say: "Krishna loved butter more than anything! Mother Yashoda kept the butter in a pot, way up high.", act: "reach", ask: "Reach up high, like Krishna!" },
      { say: "Krishna couldn't reach it. So he jumped!", act: "jump", n: 3, ask: "Jump, jump, jump!" },
      { say: "Then his friends came to help. They made a tower, one on top of the other.", act: "squat", ask: "Bend down low, like the friend at the bottom!" },
      { say: "Up, up, up! Krishna reached the pot!", act: "catch", n: 2, ask: "Catch the butter!" },
      { say: "Yum yum yum! Just then, Mother Yashoda came in. Krishna had butter all over his face! She laughed and gave him a big, big hug, because she loved him so much." },
      { say: "The end! Can you give Mama or Papa a big hug too?" },
    ],
  },
  hanuman: {
    title: "Baby Hanuman and the sun",
    beats: [
      { say: "When Hanuman was a little baby, he woke up one morning very, very hungry." },
      { say: "He looked up at the sky and saw the sun. It looked like a big, round, juicy mango!", act: "reach", ask: "Point up high at the sun!" },
      { say: "Hanuman was very strong. He bent his knees down low...", act: "squat", ask: "Bend down low, like Hanuman!" },
      { say: "...and JUMPED all the way up into the sky!", act: "jump", n: 3, ask: "Jump high, jump high, jump high!" },
      { say: "He flew closer and closer to the sun.", act: "catch", n: 1, ask: "Catch the sun!" },
      { say: "The gods smiled and said: little Hanuman, the sun is not a mango! Everybody needs its warm light. So Hanuman let the sun go, back up into the sky." },
      { say: "And the gods blessed Hanuman to be strong and brave forever.", act: "reach", ask: "Show me your big strong arms, up high!" },
      { say: "The end! You are strong and brave, just like Hanuman!" },
    ],
  },
  ganesha: {
    title: "Little Ganesha and the modaks",
    beats: [
      { say: "Little Ganesha loved modaks. Sweet, round, yummy modaks!" },
      { say: "One day, Mother Parvati made a big plate of modaks. Ganesha was so happy, he did a happy dance!", act: "jump", n: 3, ask: "Do a happy dance! Jump, jump, jump!" },
      { say: "He ate one... two... three modaks!", act: "catch", n: 3, ask: "Catch the modaks!" },
      { say: "His tummy got so big and round! He climbed onto his little mouse friend, Mushak.", act: "squat", ask: "Sit down low, like Ganesha on Mushak!" },
      { say: "Then Mother Parvati and Father Shiva asked: who can go around the whole world? Ganesha thought and thought. Then he walked around his mother and father, because they are his whole world!" },
      { say: "Everyone cheered for clever Ganesha!", act: "reach", ask: "Hands up high and cheer, hooray!" },
      { say: "The end! Ganpati Bappa Morya!" },
    ],
  },
  bunny: {
    title: "The hungry little bunny",
    beats: [
      { say: "Once there was a little bunny who woke up very hungry." },
      { say: "Hop, hop, hop! The bunny hopped out of her burrow.", act: "jump", n: 3, ask: "Hop like a bunny!" },
      { say: "She found a garden full of carrots!", act: "catch", n: 2, ask: "Catch the carrots!" },
      { say: "Crunch, crunch! Then she saw a big tall sunflower.", act: "reach", ask: "Stretch up tall like the sunflower!" },
      { say: "The bunny was sleepy now. She curled up small for a nap.", act: "squat", ask: "Curl down small, like a sleepy bunny!" },
      { say: "Shhh... The end! Night night, little bunny." },
    ],
  },
  elephant: {
    title: "The elephant who loved to splash",
    beats: [
      { say: "In a big green jungle lived a big grey elephant." },
      { say: "Stomp, stomp, stomp! The elephant walked to the river.", act: "jump", n: 3, ask: "Stomp like a big elephant!" },
      { say: "He lifted his long trunk up high...", act: "reach", ask: "Lift your trunk up high!" },
      { say: "...and SPLASH! Water everywhere! Then he found some coconuts.", act: "catch", n: 2, ask: "Catch the coconuts!" },
      { say: "The end! The elephant says: thank you, friend!" },
    ],
  },
  monkey: {
    title: "The monkey and the banana tree",
    beats: [
      { say: "A little monkey lived at the bottom of a very tall tree." },
      { say: "At the top of the tree were yummy bananas!", act: "reach", ask: "Reach up for the bananas!" },
      { say: "The monkey climbed and jumped, up, up, up!", act: "jump", n: 3, ask: "Jump, monkey, jump!" },
      { say: "He got the bananas!", act: "catch", n: 2, ask: "Catch the bananas!" },
      { say: "Ooh ooh aah aah! The end!" },
    ],
  },
  frog: {
    title: "The frog and the lily pads",
    beats: [
      { say: "A little green frog sat on a lily pad in the pond." },
      { say: "He wanted to visit his friend on the other side. He squatted down low...", act: "squat", ask: "Squat down low like a frog!" },
      { say: "...and jumped from lily pad to lily pad!", act: "jump", n: 3, ask: "Jump, froggy, jump!" },
      { say: "Look! Some flies are buzzing by.", act: "catch", n: 2, ask: "Catch the flies!" },
      { say: "Ribbit ribbit! The frog found his friend. The end!" },
    ],
  },
};

// Runs one story. The game supplies `io`:
//   narrate(text, ask) -> Promise   tell this beat (ask = what to do next, if anything)
//   remind(ask)                     nudge again while waiting
//   spawn(n)                        pop up n treats for a catch beat
//   celebrate()                     fireworks for a finished action
//   show(state)                     update the on-screen story banner
export class StoryRunner {
  constructor(io) { this.io = io; this.story = null; }
  get active() { return !!this.story; }

  start(key) {
    const st = STORIES[key];
    if (!st) return false;
    this.key = key; this.story = st; this.i = -1; this.run = (this.run || 0) + 1;
    this.next();
    return true;
  }

  stop() { this.story = null; this.run++; this.io.show(null); }

  async next() {
    const run = this.run;
    this.i++;
    const beat = this.story && this.story.beats[this.i];
    if (!beat) { this.story = null; this.io.show(null); this.io.finished && this.io.finished(this.key); return; }
    this.beat = beat; this.waiting = false; this.done = 0; this.hold = 0;
    this.io.show(this.state());
    await this.io.narrate(beat.say, beat.act ? beat.ask : "", this.i === 0 ? this.story.title : "");
    if (run !== this.run) return;                       // stopped or restarted meanwhile
    if (!beat.act) { setTimeout(() => run === this.run && this.next(), 600); return; }
    if (beat.act === "catch") this.io.spawn(beat.n || 1);
    this.waiting = true; this.waitStart = performance.now(); this.reminded = 0; this.lastSucceeded = false;
    this.io.show(this.state());
  }

  state() {
    const b = this.beat || {};
    return { title: this.story && this.story.title, text: b.say, act: this.waiting ? b.act : null, ask: b.ask,
             n: b.n || 1, done: this.done, step: this.i + 1, steps: this.story ? this.story.beats.length : 0 };
  }

  // Called every frame with what the child did since the last frame.
  tick(dt, sig) {
    if (!this.story || !this.waiting) return;
    const b = this.beat;
    const waited = (performance.now() - this.waitStart) / 1000;   // real seconds, however slow the phone runs
    if (b.act === "jump") this.done += sig.jumps;
    else if (b.act === "catch") this.done += sig.caught;
    else if (b.act === "reach") this.hold = sig.reach ? (this.hold || 0) + dt : 0;
    else if (b.act === "squat") this.hold = sig.squat ? (this.hold || 0) + dt : 0;
    if ((b.act === "reach" || b.act === "squat") && this.hold > 0.35) this.done = 1;
    const need = (b.act === "jump" || b.act === "catch") ? (b.n || 1) : 1;
    if (sig.jumps || sig.caught || this.done >= need) this.io.show(this.state());
    if (this.done >= need) {
      this.waiting = false; this.hold = 0; this.lastSucceeded = true;
      this.io.celebrate();
      setTimeout(() => this.next(), 900);
      return;
    }
    // Toddlers wander off: remind once or twice, then carry on with the story anyway.
    if (waited > 10 && this.reminded === 0) { this.reminded = 1; this.io.remind(b.ask); }
    else if (waited > 20 && this.reminded === 1) { this.reminded = 2; this.io.remind(b.ask); }
    else if (waited > 28) { this.waiting = false; this.next(); }
  }
}
