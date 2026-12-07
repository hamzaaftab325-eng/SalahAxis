import Image from "next/image";
import Link from "next/link";
import { Icon, type IconName } from "@/design/product-icons";
import { Section, Surface } from "@/design/layouts";

const principles: { title: string; text: string; icon: IconName }[] = [
  {
    title: "The Holy Kaaba",
    text: "The sacred destination in Makkah, Saudi Arabia.",
    icon: "mosque",
  },
  {
    title: "A shared direction",
    text: "Muslims around the world face the Kaaba during Salah.",
    icon: "location",
  },
  {
    title: "Geographic calculations",
    text: "The bearing depends on your geographic coordinates.",
    icon: "compass",
  },
];

const steps: { title: string; text: string; icon: IconName }[] = [
  {
    title: "Get your location",
    text: "Allow location access or choose a city manually.",
    icon: "location",
  },
  {
    title: "Calculate direction",
    text: "Our native engine finds the initial great-circle bearing.",
    icon: "layers",
  },
  {
    title: "Face the Qibla",
    text: "Use a reliable true-north reference to follow the calculated angle.",
    icon: "compass",
  },
];

const features: { title: string; text: string; icon: IconName }[] = [
  {
    title: "Independent mathematics",
    text: "Transparent, native direction calculations.",
    icon: "locate",
  },
  {
    title: "Works worldwide",
    text: "Find a bearing from valid geographic coordinates.",
    icon: "location",
  },
  {
    title: "Privacy first",
    text: "Qibla calculation runs in your browser.",
    icon: "shield",
  },
  {
    title: "Mobile friendly",
    text: "A responsive, lightweight compass with reduced-motion support.",
    icon: "compass",
  },
];

const questions = [
  [
    "How is the Qibla calculated?",
    "SalahAxis uses the initial great-circle bearing from your geographic coordinates to the documented Kaaba reference point. The displayed angle is calculated clockwise from true north.",
  ],
  [
    "Is the animated compass a live phone compass?",
    "The default north-up map shows the calculated geographic bearing. On supported devices, live mode projects absolute orientation onto the horizontal plane. Choose the top-edge mode for a flat or tilted phone, or Point phone forward for an upright phone. A reliable independent true-north reference is required for user calibration and estimated alignment. Unsupported devices retain the north-up map.",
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

export function QiblaAbout() {
  return (
    <Section
      density="compact"
      className="qf-meaning"
      id="qibla-about"
      aria-labelledby="qf-meaning-title"
    >
      <Image
        src="/qibla-finder/sanctuary.avif"
        className="qf-sanctuary-art"
        alt="Illustration of the Kaaba at Masjid al-Haram"
        width={220}
        height={220}
        sizes="(max-width: 640px) 180px, 220px"
      />
      <div className="qf-meaning-copy">
        <p className="lp-eyebrow">About Qibla</p>
        <h2 id="qf-meaning-title">
          What is <em>Qibla?</em>
        </h2>
        <p>
          The Qibla is the direction of the Kaaba in Makkah, Saudi Arabia,
          towards which Muslims turn during Salah. It is a shared direction of
          worship, wherever we live.
        </p>
        <p>
          Finding the Qibla from your location means calculating the initial
          direction along the shortest great-circle path towards the Kaaba. The
          angle is measured clockwise from geographic true north.
        </p>
      </div>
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
    </Section>
  );
}

export function QiblaContent() {
  return (
    <>
      <Section
        density="compact"
        id="qibla-how"
        className="qf-learning"
        aria-labelledby="qf-how-title"
      >
        <h2 id="qf-how-title">
          How the <em>Qibla</em> Finder works
        </h2>
        <ol className="qf-step-list">
          {steps.map((item, index) => (
            <li key={item.title}>
              <span className="qf-icon">
                <Icon name={item.icon} />
                <b>{index + 1}</b>
              </span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>
      <Section
        density="compact"
        className="qf-why"
        aria-labelledby="qf-why-title"
      >
        <h2 id="qf-why-title">
          Why use SalahAxis <em>Qibla</em> Finder?
        </h2>
        <div className="qf-feature-strip">
          {features.map((item) => (
            <Surface variant="product" className="qf-feature" key={item.title}>
              <span className="qf-icon">
                <Icon name={item.icon} />
              </span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </Surface>
          ))}
        </div>
      </Section>
      <Section
        density="compact"
        className="qf-global"
        aria-labelledby="qf-global-title"
      >
        <Image
          src="/qibla-finder/globe.avif"
          className="qf-globe-art"
          alt=""
          width={560}
          height={126}
          sizes="(max-width: 640px) 100vw, 48vw"
        />
        <div className="qf-global-copy">
          <p className="lp-eyebrow">A global direction</p>
          <h2 id="qf-global-title">
            From anywhere to the <em>Kaaba.</em>
          </h2>
          <p>
            At home or traveling, find your calculated direction towards the
            Kaaba. One sacred destination, many starting points.
          </p>
          <small>Editorial illustration, not a calculated route.</small>
        </div>
      </Section>
      <Section
        density="compact"
        className="qf-accuracy"
        aria-labelledby="qf-accuracy-title"
      >
        <p className="lp-eyebrow">Precision with clarity</p>
        <h2 id="qf-accuracy-title">
          True north, magnetic north and Qibla accuracy
        </h2>
        <p>
          The calculation uses the spherical great-circle model. Device
          calibration, magnetic interference and your own alignment affect
          physical compass use. If unsure, follow the guidance of your local
          masjid.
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
        <h2 id="qf-faq-title">Questions about Qibla direction</h2>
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
