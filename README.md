# Jigyasa

**An AI mentor that teaches in the language you think in.**

Jigyasa is a multilingual learning companion for students, professionals and curious learners. We’re building it for the [Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon) in the **Learn a New Skill** track.

## What a lesson looks like

Imagine learning about load balancing and asking, *“Agar Server A down ho gaya toh?”*

1. **Learn** — The mentor walks you through a live diagram. Switch off Server A and watch what happens to incoming requests.
2. **Draw** — Add a backup server, connect it to the load balancer and explain your design by voice or text.
3. **Test** — Predict where the next request will go. Try the simulation, get feedback and revisit any step that’s unclear.

```mermaid
flowchart LR
    Client --> LB[Load balancer]
    LB -. Health check fails .-> A["Server A - offline"]
    LB -->|Next request| B["Server B - online"]
```

## How we plan to build it

- **Generative UI** turns lesson plans into interactive diagrams, simulation controls and quizzes.
- **Sarvam’s language model** plans lessons around the learner’s goals and adapts explanations to their questions.
- **Saaras** transcribes spoken questions and explanations, including Hinglish.
- **Bulbul** narrates the lesson as the visual examples change.

System design and computer networks are our first example topics. Our goal is to make personalised mentorship accessible across languages, locations and backgrounds.

## Project status

Early design stage. Setup instructions will follow with the first working prototype.
