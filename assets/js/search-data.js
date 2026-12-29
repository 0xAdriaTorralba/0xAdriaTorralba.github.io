// How text goes into this file:
// - ninja-keys inserts a title as HTML, so escape it exactly once. Titles can
//   already contain entities ("Binary &amp; Main"), hence escape_once.
// - jsonify writes the JavaScript string, with its quotes. Do not add quotes.
// get the ninja-keys element
const ninja = document.querySelector('ninja-keys');

// add the home and posts menu items
ninja.data = [{
    id: "nav-about",
    title: "about",
    section: "Navigation",
    handler: () => {
      window.location.href = "/";
    },
  },{id: "nav-security",
          title: "security",
          description: "I audit blockchain systems, primarily Zero-Knowledge proving infrastructure (zkVMs, circuits, recursion layers) and DeFi protocols.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/security/";
          },
        },{id: "nav-github",
          title: "github",
          description: "GitHub activity and a full, filterable, record of open-source contributions (PRs).",
          section: "Navigation",
          handler: () => {
            window.location.href = "/github/";
          },
        },{id: "nav-research",
          title: "research",
          description: "Publications and academic-service work — peer review committees and poster juries.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/research/";
          },
        },{id: "nav-talks",
          title: "talks",
          description: "Invited talks and presentations.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/talks/";
          },
        },{id: "nav-side-projects",
          title: "(side)projects",
          description: "Research and engineering projects.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/projects/";
          },
        },{id: "nav-cv",
          title: "cv",
          description: "You can download my CV on this page.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/cv/";
          },
        },{id: "nav-news",
          title: "news",
          description: "",
          section: "Navigation",
          handler: () => {
            window.location.href = "/news/";
          },
        },{id: "audits-zisk-zkvm-binary-amp-main-circuits-review",
          title: "ZisK zkVM — Binary \u0026amp; Main circuits review",
          description: "ZisK is a general-purpose zkVM — a virtual machine that produces a zero-knowledge proof of any RISC-V program\u0026#39;s execution. This engagement reviewed the core PIL2 arithmetic circuits (binary opcode evaluation and the main execution-trace constraints that stitch execution segments together). Thirteen issues surfaced, including one critical — see the public report below.",
          section: "Audits",handler: () => {
              window.location.href = "/audits/openzeppelin-zisk-binary-and-main/";
            },},{id: "news-our-paper-analysing-and-benchmarking-zk-rollups-will-be-presented-at-zksummit-12-on-october-8th-at-lisbon-speaking-head",
          title: "Our paper “Analysing and Benchmarking ZK-Rollups” will be presented at zkSummit 12 on...",
          description: "",
          section: "News",},{id: "news-i-will-be-presenting-unmasking-the-illusion-the-shortcomings-of-zero-knowledge-rollups-in-achieving-privacy-at-recsi-2024-on-october-24th-at-león-speaking-head",
          title: "I will be presenting “Unmasking the Illusion: The Shortcomings of ‘Zero-Knowledge’ Rollups in...",
          description: "",
          section: "News",},{id: "news-i-will-be-doing-a-research-stay-at-chalmers-university-of-technology-göteborg-sweden-at-securalab-research-group-under-the-supervision-of-dr-muoi-tran",
          title: "I will be doing a Research Stay at Chalmers University of Technology (Göteborg,...",
          description: "",
          section: "News",},{id: "news-our-article-a-taxonomy-of-security-analysis-of-blockchain-layer-2-scalability-solutions-and-future-directions-just-got-pre-accepted-tada",
          title: "Our article “A Taxonomy of Security Analysis of Blockchain Layer 2 Scalability Solutions...",
          description: "",
          section: "News",},{id: "news-i-will-be-giving-a-talk-based-on-the-work-from-a-taxonomy-of-security-analysis-of-blockchain-layer-2-scalability-solutions-and-future-directions-at-chalmers-university-of-technology-on-june-17th-2025-speaking-head",
          title: "I will be giving a talk based on the work from “A Taxonomy...",
          description: "",
          section: "News",},{id: "news-i-joined-openzeppelin-as-an-intern-to-audit-zkvms-and-smart-contracts-and-to-research-zero-knowledge-cryptography-and-fully-homomorphic-encryption-tada",
          title: "I joined OpenZeppelin as an intern to audit zkVMs and smart contracts, and...",
          description: "",
          section: "News",},{id: "news-our-openzeppelin-security-review-of-the-zisk-zkvm-binary-amp-main-circuits-is-public-1-critical-2-high-1-medium-and-3-low-severity-issues-read-the-report-or-the-engagement-summary-mag",
          title: "Our OpenZeppelin security review of the ZisK zkVM — Binary \u0026amp; Main circuits...",
          description: "",
          section: "News",},{id: "news-i-presented-the-findings-from-the-zisk-open-source-review-at-aleph-hub-buenos-aires-as-part-of-the-real-time-proofs-in-motion-day-during-devconnect-buenos-aires-25-speaking-head",
          title: "I presented the findings from the ZisK Open Source Review at Aleph Hub...",
          description: "",
          section: "News",},{id: "news-i-presented-our-paper-a-taxonomy-and-security-analysis-of-rollup-architectures-in-ethereum-blockchain-at-recsi-2026-universidad-de-la-laguna-tenerife-page-facing-up",
          title: "I presented our paper “A Taxonomy and Security Analysis of Rollup Architectures in...",
          description: "",
          section: "News",},{id: "news-our-team-stack-too-deep-finished-9th-of-34-peaking-at-3rd-at-the-wonderland-ctf-during-ethcc-cannes-more-on-the-security-page-joystick",
          title: "Our team “Stack Too Deep” finished 9th of 34 (peaking at 3rd) at...",
          description: "",
          section: "News",},{id: "news-croisette-cc-built-at-ethglobal-cannes-2026-won-1st-place-best-openclaw-agent-on-0g-trophy",
          title: "Croisette.cc, built at ETHGlobal Cannes 2026, won 1st place — Best OpenClaw Agent...",
          description: "",
          section: "News",},{id: "news-i-gave-the-talk-breaking-rollups-how-sequencer-design-shapes-your-l2-s-attack-surface-at-ethprague-2026-recording-and-slides-on-the-talk-page-speaking-head",
          title: "I gave the talk “Breaking Rollups: How Sequencer Design Shapes Your L2’s Attack...",
          description: "",
          section: "News",},{id: "news-i-started-as-a-blockchain-security-researcher-at-openzeppelin-auditing-smart-contracts-and-working-on-erc-standards-tada",
          title: "I started as a Blockchain Security Researcher at OpenZeppelin, auditing smart contracts and...",
          description: "",
          section: "News",},{id: "news-my-falcon-512-post-quantum-signature-verifier-for-starknet-accounts-was-merged-into-openzeppelin-cairo-pq-verifiers-pr-2-it-fits-starknet-s-validation-limits-details-on-the-security-page-lock",
          title: "My Falcon-512 post-quantum signature verifier for Starknet accounts was merged into OpenZeppelin/cairo-pq-verifiers —...",
          description: "",
          section: "News",},{id: "news-i-proposed-an-erc-7535-native-asset-vault-extension-to-openzeppelin-contracts-pr-6624-hammer-and-wrench",
          title: "I proposed an ERC-7535 Native Asset Vault extension to OpenZeppelin Contracts — PR...",
          description: "",
          section: "News",},{id: "news-my-erc-7535-native-asset-vault-extension-was-merged-into-openzeppelin-contracts-pr-6624-tagged-for-the-5-8-milestone-rocket",
          title: "My ERC-7535 Native Asset Vault extension was merged into OpenZeppelin Contracts — PR...",
          description: "",
          section: "News",},{id: "news-my-toggle-fan-speed-command-for-the-fan-control-raycast-extension-was-merged-one-keystroke-switches-the-mac-s-fans-between-macos-control-and-full-speed-dash",
          title: "My Toggle Fan Speed command for the Fan Control Raycast extension was merged...",
          description: "",
          section: "News",},{id: "news-my-native-switching-and-mode-selection-for-the-toggle-menu-bar-raycast-extension-was-merged-it-replaces-the-applescript-with-native-controls-and-adds-a-set-menu-bar-mode-command-more-on-my-raycast-extensions-page-white-check-mark",
          title: "My native switching and mode selection for the Toggle Menu Bar Raycast extension...",
          description: "",
          section: "News",},{id: "news-i-released-vim-keybindings-for-bike-v0-1-0-an-open-source-extension-that-brings-vim-style-modal-editing-to-the-bike-outliner-on-macos-keyboard",
          title: "I released Vim Keybindings for Bike v0.1.0, an open-source extension that brings Vim-style...",
          description: "",
          section: "News",},{id: "news-eleven-of-my-widgets-for-raycast-store-extensions-were-merged-among-them-fan-control-brew-wi-fi-hue-display-modes-and-speedtest-plus-a-fix-that-brings-back-the-gas-price-in-ethereum-gas-tracker-the-full-list-is-on-my-raycast-extensions-page-bar-chart",
          title: "Eleven of my widgets for Raycast Store extensions were merged, among them Fan...",
          description: "",
          section: "News",},{id: "news-my-bike-sharing-extension-is-now-in-the-raycast-store-live-bikes-e-bikes-and-free-docks-at-bike-share-stations-in-more-than-700-cities-with-widgets-and-a-menu-bar-count-more-on-its-project-page-bike",
          title: "My Bike Sharing extension is now in the Raycast Store: live bikes, e-bikes...",
          description: "",
          section: "News",},{id: "projects-pedal",
          title: "Pedal",
          description: "Native iOS, watchOS and WidgetKit app for real-time bike and dock availability at bike-share stations worldwide, powered by the CityBikes API. In development.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/bicing_ios/";
            },},{id: "projects-vim-keybindings-for-bike",
          title: "Vim Keybindings for Bike",
          description: "Vim-style modal editing for the Bike 2 outliner on macOS: hjkl over rows, counts, dd/yy/p with an outline-aware register, folding and a row-wise visual mode. Open source (MIT).",
          section: "Projects",handler: () => {
              window.location.href = "/projects/bike_vim_keybindings/";
            },},{id: "projects-croisette-cc",
          title: "Croisette.cc",
          description: "Hackathon project at ETHGlobal Cannes 2026. Effortless, 24/7 investing managed by AI agents on 0G\u0026#39;s compute network. Won 1st place — Best OpenClaw Agent on 0G.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/croisette_cc/";
            },},{id: "projects-data-visualisation-in-linguistics",
          title: "Data Visualisation in Linguistics",
          description: "Visualisation of toxicity in Social Networks made with Django, Highcharts and D3.js.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/data_vis_linguistics/";
            },},{id: "projects-délégative",
          title: "Délégative",
          description: "Hackathon project at EthGlobal Paris 2023. Implemented an off-chain DAO liquid democracy voting application with identity proofs and vote delegations. Won 1st place from ApeCoinDAO, Top 5 from Sismo and Pool Prize for The Graph.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/delegative/";
            },},{id: "projects-yet-another-fractal-explorer",
          title: "Yet Another Fractal Explorer",
          description: "Final double BSc project about visualisation of fractals made with Unity3D.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/fractal_explorer/";
            },},{id: "projects-bike-sharing-for-raycast",
          title: "Bike Sharing for Raycast",
          description: "Raycast extension with live bikes, e-bikes and free docks at bike-share stations in more than 700 cities, with favorite groups, widgets and a menu-bar count. Published in the Raycast Store.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/raycast_bicing/";
            },},{id: "projects-raycast-extensions",
          title: "Raycast extensions",
          description: "A collection of Raycast extensions for my own macOS workflow, two of them published in the Raycast Store (Bike Sharing and Hyperduck History), plus merged contributions to other Store extensions: Toggle Menu Bar, Fan Control and eleven widgets.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/raycast_extensions/";
            },},{id: "projects-the-sand-walker",
          title: "The Sand Walker",
          description: "Hackathon project at EthPrague 2023. Took inspiration from the Etherenauts project to learn Solidity, then adapted it to learn Cairo 1.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/sand_walker/";
            },},{id: "projects-sis",
          title: "Sis",
          description: "Local-first scratchpad for macOS, iPhone and iPad: six fixed spaces, zero clutter. Written in Swift 6 with CloudKit sync, widgets and a watchOS companion. In development.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/sis/";
            },},{id: "projects-twitter-2021-recsys-challenge",
          title: "Twitter 2021 RecSys Challenge",
          description: "Implementation of a Recommender System that predicts interactions for Twitter users. Reached 14th place overall and 8th position in the Like leaderboard.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/twitter_recsys/";
            },},{id: "projects-gramática-pedagógica-del-chino",
          title: "Gramática Pedagógica del Chino",
          description: "Chinese-learning wiki built on Wiki.js 2, extended through an nginx injection layer with level tagging, text-to-speech and a reviewed DOCX chapter importer. In development.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/wiki_xines/";
            },},{id: "talks-scaling-at-a-security-cost-unveiling-the-security-assumptions-behind-today-39-s-blockchain-layer-2-scaling-solutions",
          title: "Scaling at a (Security) Cost: Unveiling the Security Assumptions Behind Today\u0026#39;s Blockchain Layer...",
          description: "Reviewing baseline L1 security assumptions and analysing the trade-offs introduced by Layer 2 solutions.",
          section: "Talks",handler: () => {
              window.location.href = "/talks/chalmers_l2_security/";
            },},{id: "talks-a-comparison-of-layer-2-techniques-for-scaling-blockchains-preliminary-work",
          title: "A Comparison of Layer 2 Techniques for Scaling Blockchains (Preliminary Work)",
          description: "Early presentation of ongoing research comparing Layer 2 blockchain scaling techniques.",
          section: "Talks",handler: () => {
              window.location.href = "/talks/comparison_l2_preliminary/";
            },},{id: "talks-a-comparison-of-layer-2-techniques-for-scaling-blockchains",
          title: "A Comparison of Layer 2 Techniques for Scaling Blockchains",
          description: "Reviews and compares Layer 2 off-chain scaling techniques, analysing usability, security, and cost properties.",
          section: "Talks",handler: () => {
              window.location.href = "/talks/comparison_l2_recsi/";
            },},{id: "talks-breaking-rollups-how-sequencer-design-shapes-your-l2-39-s-attack-surface",
          title: "Breaking Rollups: How Sequencer Design Shapes Your L2\u0026#39;s Attack Surface",
          description: "Classifying L2 rollup sequencer architectures (stand-alone, pipeline, distributed) and mapping attack surfaces across transaction-processing stages.",
          section: "Talks",handler: () => {
              window.location.href = "/talks/ethprague_breaking_rollups/";
            },},{id: "talks-hands-on-zero-knowledge-basics-kzg-commitments",
          title: "Hands-on Zero-Knowledge Basics - KZG Commitments",
          description: "A hands-on workshop on the fundamentals of zero-knowledge proofs, focused on KZG polynomial commitments.",
          section: "Talks",handler: () => {
              window.location.href = "/talks/kzg_commitments/";
            },},{id: "talks-reality-and-adoption-of-blockchain-technology",
          title: "Reality and Adoption of Blockchain Technology",
          description: "The real state of blockchain technology adoption — hype vs. reality, practical use cases, and maturity.",
          section: "Talks",handler: () => {
              window.location.href = "/talks/reality_adoption_blockchain/";
            },},{id: "talks-security-analysis-of-layer-1-and-layer-2-extensions",
          title: "Security Analysis of Layer 1 and Layer 2 Extensions",
          description: "Security considerations when building on or extending Ethereum\u0026#39;s Layer 1 and its Layer 2 ecosystem.",
          section: "Talks",handler: () => {
              window.location.href = "/talks/security_l1_l2/";
            },},{id: "talks-a-taxonomy-and-security-analysis-of-rollup-architectures-in-ethereum-blockchain",
          title: "A Taxonomy and Security Analysis of Rollup Architectures in Ethereum Blockchain",
          description: "Presenting a systematic taxonomy of Ethereum rollup architectures and their associated security threats.",
          section: "Talks",handler: () => {
              window.location.href = "/talks/taxonomy_rollup_architectures/";
            },},{id: "talks-a-taxonomy-of-security-analysis-of-blockchain-layer-2-scalability-solutions-and-future-directions",
          title: "A Taxonomy of Security Analysis of Blockchain Layer 2 Scalability Solutions and Future...",
          description: "A survey presenting a systematic taxonomy for analysing the security of Layer 2 scalability solutions.",
          section: "Talks",handler: () => {
              window.location.href = "/talks/taxonomy_security_l2/";
            },},{id: "talks-unmasking-the-illusion-the-shortcomings-of-39-zero-knowledge-39-rollups-in-achieving-privacy",
          title: "Unmasking the Illusion: The Shortcomings of \u0026#39;Zero-Knowledge\u0026#39; Rollups in Achieving Privacy",
          description: "Exploring the privacy limitations of ZK-Rollups and why their name is misleading.",
          section: "Talks",handler: () => {
              window.location.href = "/talks/unmasking_zk_privacy/";
            },},{id: "talks-hands-on-kzg-commitments-and-eip-4844",
          title: "Hands-on KZG Commitments and EIP-4844",
          description: "A hands-on workshop on KZG polynomial commitments with a focus on their role in EIP-4844 (Proto-Danksharding), given on the same day the Dencun upgrade went live.",
          section: "Talks",handler: () => {
              window.location.href = "/talks/yacademy_kzg_workshop/";
            },},{id: "talks-findings-from-the-zisk-open-source-review",
          title: "Findings from the ZisK Open Source Review",
          description: "Walkthrough of OpenZeppelin\u0026#39;s security review of the ZisK zkVM — security properties, encapsulation, vulnerabilities, observations, and tooling from the audit.",
          section: "Talks",handler: () => {
              window.location.href = "/talks/zisk_open_source_review/";
            },},{id: "talks-zero-knowledge-for-privacy-succinct-for-scalability",
          title: "Zero-Knowledge for Privacy, Succinct for Scalability",
          description: "Exploring the dual role of zero-knowledge proofs in blockchain: ZK for privacy and succinct proofs for scalability.",
          section: "Talks",handler: () => {
              window.location.href = "/talks/zk_privacy_scalability/";
            },},{
        id: 'social-email',
        title: 'email',
        section: 'Socials',
        handler: () => {
          window.open("mailto:%63%72%79%70%74%6F@%30%78%41%64%72%69%61%54%6F%72%72%61%6C%62%61.%6D%65", "_blank");
        },
      },{
        id: 'social-github',
        title: 'GitHub',
        section: 'Socials',
        handler: () => {
          window.open("https://github.com/0xAdriaTorralba", "_blank");
        },
      },{
        id: 'social-linkedin',
        title: 'LinkedIn',
        section: 'Socials',
        handler: () => {
          window.open("https://www.linkedin.com/in/adriatorralba-agell", "_blank");
        },
      },{
        id: 'social-scholar',
        title: 'Google Scholar',
        section: 'Socials',
        handler: () => {
          window.open("https://scholar.google.com/citations?user=0E-7eG8AAAAJ", "_blank");
        },
      },{
        id: 'social-orcid',
        title: 'ORCID',
        section: 'Socials',
        handler: () => {
          window.open("https://orcid.org/0000-0002-1889-3404", "_blank");
        },
      },{
        id: 'social-wos_researcher_id',
        title: 'Wos_researcher_id',
        section: 'Socials',
        handler: () => {
          window.open("", "_blank");
        },
      },{
        id: 'social-x',
        title: 'X',
        section: 'Socials',
        handler: () => {
          window.open("https://twitter.com/0xAdriaTorralba", "_blank");
        },
      },{
      id: 'light-theme',
      title: 'Change theme to light',
      description: 'Change the theme of the site to Light',
      section: 'Theme',
      handler: () => {
        setThemeSetting("light");
      },
    },
    {
      id: 'dark-theme',
      title: 'Change theme to dark',
      description: 'Change the theme of the site to Dark',
      section: 'Theme',
      handler: () => {
        setThemeSetting("dark");
      },
    },
    {
      id: 'system-theme',
      title: 'Use system default theme',
      description: 'Change the theme of the site to System Default',
      section: 'Theme',
      handler: () => {
        setThemeSetting("system");
      },
    },];
