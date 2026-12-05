import Image from "next/image";
import Link from "next/link";
import { Icon, type IconName } from "@/design/product-icons";
import { Section, Surface } from "@/design/layouts";

const features: { title: string; text: string; icon: IconName }[] = [
  {
    title: "Qibla angle",
    text: "Degrees clockwise from true north.",
    icon: "compass",
  },
  {
    title: "Animated compass",
    text: "A readable, interactive bearing diagram.",
    icon: "locate",
  },
  {
    title: "Multiple ways",
    text: "Detect your position or select a city.",
    icon: "location",
  },
  {
    title: "Native calculation",
    text: "Independent geographic mathematics.",
    icon: "layers",
  },
];

const steps: { title: string; text: string; icon: IconName }[] = [
  {
    title: "Set your location",
    text: "Allow location access or choose a city manually.",
    icon: "location",
  },
  {
    title: "View your bearing",
    text: "Read the calculated angle and compass direction.",
    icon: "compass",
  },
  {
    title: "Face the Qibla",
    text: "Align with a reliable true-north reference.",
    icon: "mosque",
  },
];

const principles: { title: string; text: string; icon: IconName }[] = [
  {
    title: "One direction, one Ummah",
    text: "Muslims face the same sacred destination in prayer.",
    icon: "mosque",
  },
  {
    title: "A fixed geographic point",
    text: "The bearing leads towards the Kaaba in Makkah.",
    icon: "compass",
  },
  {
    title: "Wherever life takes you",
    text: "Your bearing depends on where you stand.",
    icon: "location",
  },
];

const questions = [
  [
    "How is the Qibla calculated?",
    "SalahAxis uses the initial great-circle bearing from your geographic coordinates to the documented Kaaba reference point. The displayed angle is calculated clockwise from true north.",
  ],
  [
    "Is the animated compass a live phone compass?",
    "No. The animated instrument displays a calculated bearing, not a device sensor reading. Its manual rotation control is an illustrative view. For physical alignment, use a reliable true-north reference.",
  ],
  [
    "What is the difference between true north and magnetic north?",
    "True north points towards the geographic North Pole. Magnetic north is the direction indicated by a magnetic compass. The difference varies by place and time. Apply the appropriate local correction if using a magnetic compass.",
  ],
  [
    "Do I need to share my device location?",
    "No. You can choose a city from the reviewed location directory. Device coordinates used by this page remain in the browser for calculation.",
  ],
  [
    "Why is a direction sometimes unavailable?",
    "A unique initial bearing is undefined at the Kaaba reference point, its antipode and the geographic poles. We show an unavailable state rather than inventing an angle.",
  ],
] as const;

export function QiblaContent() {
  return (
    <>
      <Surface variant="product" className="qf-feature-strip">
        {features.map((item) => (
          <div className="qf-feature" key={item.title}>
            <span className="qf-icon">
              <Icon name={item.icon} />
            </span>
            <div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          </div>
        ))}
      </Surface>
      <Section
        density="compact"
        className="qf-meaning"
        aria-labelledby="qf-meaning-title"
      >
        <Image
          src="/qibla-finder/globe.avif"
          className="qf-globe-art"
          alt=""
          width={560}
          height={126}
          sizes="(max-width: 640px) 100vw, 46vw"
        />
        <div className="qf-meaning-copy">
          <p className="lp-eyebrow">One sacred destination</p>
          <h2 id="qf-meaning-title">
            What is the <em>Qibla?</em>
          </h2>
          <p>
            The Qibla is the direction of the Kaaba in Makkah, towards which
            Muslims face during Salah. Wherever we live, our destination in
            prayer is shared.
          </p>
          <small>Editorial illustration — not a calculated route or map.</small>
        </div>
        <Icon name="mosque" className="qf-meaning-icon" />
      </Section>
      <Section
        density="compact"
        className="qf-learning"
        aria-label="Understanding Qibla"
      >
        <Surface variant="product" className="qf-steps">
          <h2>How it works</h2>
          <p>Find your direction in three simple steps.</p>
          <ol className="qf-step-list">
            {steps.map((item, index) => (
              <li key={item.title}>
                <span className="qf-icon">
                  <Icon name={item.icon} />
                  <b>{index + 1}</b>
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </Surface>
        <Surface variant="product" className="qf-understand">
          <Image
            src="/qibla-finder/sanctuary.avif"
            className="qf-sanctuary-art"
            width={220}
            height={220}
            alt=""
            sizes="(max-width: 640px) 75vw, 220px"
          />
          <div>
            <h2>
              Understanding the <em>Qibla.</em>
            </h2>
            <p>
              A constant destination that connects Muslims around the world in
              worship.
            </p>
            <ul className="qf-principles">
              {principles.map((item) => (
                <li key={item.title}>
                  <span className="qf-icon">
                    <Icon name={item.icon} />
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Surface>
      </Section>
      <Section
        density="compact"
        className="qf-accuracy"
        aria-labelledby="qf-accuracy-title"
      >
        <p className="lp-eyebrow">Precision with clarity</p>
        <h2 id="qf-accuracy-title">
          Know your direction, understand your reference.
        </h2>
        <p>
          Independent spherical great-circle calculations use the documented
          Kaaba reference. Device calibration, magnetic interference and your
          own alignment affect physical compass use. If unsure, follow the
          guidance of your local masjid.
        </p>
        <Link href="/data-notices">
          Explore our data and methodology notices →
        </Link>
      </Section>
      <Section
        density="compact"
        className="qf-faq"
        aria-labelledby="qf-faq-title"
      >
        <p className="lp-eyebrow">Frequently asked questions</p>
        <h2 id="qf-faq-title">Clarity in every direction.</h2>
        {questions.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </Section>
      <Section density="compact" className="qf-related">
        <h2>Continue your daily practice</h2>
        <Link href="/prayer-times">Prayer Times →</Link>
        <Link href="/islamic-calendar">Islamic Calendar →</Link>
        <Link href="/api-viewer">Developer API →</Link>
      </Section>
    </>
  );
}
