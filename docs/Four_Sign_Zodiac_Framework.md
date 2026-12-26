# The Four-Sign Zodiac Archetype Framework

Astral IV is a symbolic framework for reflecting on private motivation, outward expression, and the different considerations that shape a person's judgment. It uses a birth month and day to generate one of twelve archetypes. The readings are interpretive prompts. Use observed behavior and evidence for consequential decisions about people.

## The four roles

| Role in the app | Framework role | Meaning |
| --- | --- | --- |
| Inner Engine | Core | The birth-date sign, representing private motivation and orientation |
| Outward Style | Exterior | The next sign in the same element, representing how someone engages with others and communicates value |
| Balance Scale | Two internal signs | An opposing pair of perspectives that can help weigh a decision |

The four signs describe one integrated archetype. The exterior represents genuine outward expression. The internal pair is unordered, and the framework assigns neither a universal hierarchy nor a numerical weighting to the signs.

## The geometry

Index the zodiac from Aries at 0 to Pisces at 11. With core index `n`, the app computes:

- Exterior at `(n + 4) % 12`, a forward turn of 120°.
- Internal pair at `(n + 3) % 12` and `(n + 9) % 12`, the two squares at ±90° from the core.
- Core from an exterior index `e` at `(e + 8) % 12`.

Astral IV implements the square construction as a derived rule. The core and exterior share an element. The internal signs oppose each other and share the core's modality. The app uses a month-and-day lookup and offers an alternate core near a sign boundary.

| Element | Forward core-to-exterior rotation |
| --- | --- |
| Fire | Aries → Leo → Sagittarius → Aries |
| Earth | Taurus → Virgo → Capricorn → Taurus |
| Air | Gemini → Libra → Aquarius → Gemini |
| Water | Cancer → Scorpio → Pisces → Cancer |

## The twelve archetypes

The last column is the exterior's value proposition. In this framework, selling includes how someone makes value visible through their work, communication, or relationships.

| Exterior | Core | Internal pair | What the exterior sells |
| --- | --- | --- | --- |
| Aries | Sagittarius | Virgo, Pisces | Action |
| Taurus | Capricorn | Aries, Libra | Tangibility, processes and results |
| Gemini | Aquarius | Taurus, Scorpio | Information and data |
| Cancer | Pisces | Gemini, Sagittarius | Emotional bonds |
| Leo | Aries | Cancer, Capricorn | Individual personhood |
| Virgo | Taurus | Leo, Aquarius | Practical skills and competence |
| Libra | Gemini | Virgo, Pisces | Social connection |
| Scorpio | Cancer | Aries, Libra | In-depth intuition |
| Sagittarius | Leo | Taurus, Scorpio | Excitement and optimism |
| Capricorn | Virgo | Gemini, Sagittarius | Long-term planning and execution |
| Aquarius | Libra | Cancer, Capricorn | Deep intellectual systems thinking |
| Pisces | Scorpio | Leo, Aquarius | Dreams |

## The Tempo Flip

The app presents modality as a difference in rhythm between the exterior and the core. Cardinal maps to Starter, fixed to Anchor, and mutable to Adapter.

| Exterior modality | Core and internal modality | Interpretive lens |
| --- | --- | --- |
| Cardinal | Mutable | Outward initiative can draw on flexible private analysis. |
| Fixed | Cardinal | An outwardly consistent style can draw on private initiative. |
| Mutable | Fixed | Outward adaptability can draw on a persistent private commitment. |

The framework associates fixed exteriors with a particular form of business-mindedness through this combination of outward consistency and inward initiative. Commercial specialization and proven competence are separate considerations.

## Using a reading

The five chapters introduce Inner drive, Outward style, Balance, Whole map, and In practice. The hosted app lets readers open the practical guides from the welcome screen using a sample reading or from the final chapter of their own reading. The guides cover decisions, relationships, collaboration, offers, learning, habits, and creative blocks. Each starts with a recognizable situation and gives the reader an action and a way to observe the result.

The four perspectives use the core to set the aim, the internal pair to check from two directions, and the outward sign to make the result visible. Each guide includes a worked example that shows why one consideration carries more weight in that situation and how the judgment changes the next step. The final chapter also includes the dedicated outward-sign exercise. The World atlas opens all twelve individual guides while retaining the saved reading.

Each guide helps readers notice their own motives, habits, and assumptions and understand another person through questions, what they say, and what they do. The sign mapping comes from this framework. Research links support the methods used in the exercises.

[Venus in Drafts](https://venus-in-drafts.pages.dev/) (formerly Astral IV Journal; the legacy `astral-iv-journal.pages.dev` domain permanently redirects there with HTTP 301) is the companion self-guided communication therapy studio. It pairs the four-sign framework with a freeform Message Drafter, a "Do I need to reply?" pause check, a Boundary & Decision Planner with refusal fallbacks, Vesper (a customizable zero-AI 3D companion running 8 guided sessions), 35 reflection guides, 12 communication pattern portraits with Polite Ambiguity Mirrors, 15 interactive Casebook rehearsals, and a 14-study research reference across all five languages. Each practical guide in Astral IV links into the matching Venus in Drafts reading and exterior case, and article exercises can return to Astral IV at the named guide via `/?mode=reading&practice=<id>`. People with a saved reading can use their signs there without changing their saved chapter; new readers see the sample.

**Compare Someone** examines two archetypes' exterior value propositions, differences in tempo, and exact sign matches across roles. For example, an Aries core maps to a Leo exterior with Cancer and Capricorn internally. A second reading with a Cancer exterior shares a sign with one of that first archetype's internal perspectives, so the comparison can explore how the same sign is expressed in different roles.

Directional attraction models and comprehensive compatibility scoring remain provisional. The comparison treats shared signs as prompts for conversation and grounds practical advice in demonstrated behavior, reliability, and shared standards.
