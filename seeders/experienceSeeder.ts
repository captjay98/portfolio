import {
  databases,
  ID,
  appwriteConfig,
  EXPERIENCES_COLLECTION_ID,
} from "@/lib/appwrite";

export const experienceData = [
  {
    title: "Lead Mobile Developer",
    company: "SchoolTry AB",
    location: "Abuja, Nigeria",
    start_date: "2024-12-16",
    end_date: null,
    description:
      "Responsible for overseeing the development and maintenance of mobile Applications.",
    category_ids: ["Mobile Development"],
    technology_ids: ["Flutter"],
  },
  {
    title: "Mobile Developer",
    company: "SchoolTry AB",
    location: "Abuja, Nigeria",
    start_date: "2024-06-16",
    end_date: "2024-12-16",
    description:
      "Maintained and developed new features for the Legacy K12 SchoolTry mobile application",
    category_ids: ["Mobile Development"],
    technology_ids: ["Flutter"],
  },
  {
    title: "Software Engineer",
    company: "AirBills Digital",
    location: "Remote",
    start_date: "2022-01-01",
    end_date: "2024-06-16",
    description: "Built Various web applications for different clients",
    category_ids: ["Frontend Development", "Backend Development"],
    technology_ids: [
      "Django",
      "Express",
      "Hono",
      "Laravel",
      "PostgreSQL",
      "Redis",
      "MongoDB",
      "React",
      "Vue.js",
      "Tailwind CSS",
    ],
  },
  {
    title: "Software Engineer",
    company: "Freelance",
    location: "Remote",
    start_date: "2019-01-01",
    end_date: "2024-06-16",
    description: "Built Various web applications for different clients",
    category_ids: ["Frontend Development", "Backend Development"],
    technology_ids: [
      "Django",
      "Express",
      "Hono",
      "Laravel",
      "PostgreSQL",
      "Redis",
      "MongoDB",
      "React",
      "Vue.js",
      "Tailwind CSS",
    ],
  },
  {
    title: "Founder",
    company: "LivestockAI",
    location: "Remote",
    start_date: "2026-02-01",
    end_date: null,
    description: "Founder of LivestockAI, building Farmhand and FarmOps, an AI-native operations and finance platform for commercial livestock farms in Nigeria.",
    category_ids: ["Backend Development"],
    technology_ids: ["PostgreSQL"],
  },
  {
    title: "CTO",
    company: "OneSecOS",
    location: "Remote",
    start_date: "2026-12-01",
    end_date: null,
    description: "Leading engineering at OneSecOS, a multi-tenant security, workforce and facility operations platform for Nigerian and UK organizations.",
    category_ids: ["Backend Development"],
    technology_ids: ["Laravel", "PostgreSQL", "Docker"],
  },
  {
    title: "Software Engineer",
    company: "Eweko",
    location: "Remote",
    start_date: "2025-06-01",
    end_date: null,
    description: "Building Eweko's agricultural marketplace: a Next.js app for buyers, farmers and admins on a NestJS API, with wallets and farmer NIN verification.",
    category_ids: ["Frontend Development", "Backend Development"],
    technology_ids: ["Node.js", "Express", "React", "Next.js", "TypeScript", "PostgreSQL"],
  },
  {
    title: "CTO",
    company: "Projavi",
    location: "Remote",
    start_date: "2024-10-01",
    end_date: null,
    description: "CTO at Projavi, leading engineering across a Laravel API with a TypeScript web app and a Flutter mobile app.",
    category_ids: ["Backend Development"],
    technology_ids: ["Laravel", "PostgreSQL", "Next.js", "Flutter"],
  },
  {
    title: "Founder",
    company: "DeliveryNexus",
    location: "Remote",
    start_date: "2023-03-01",
    end_date: null,
    description: "Founder of DeliveryNexus, a multi-tenant commerce and logistics platform: Laravel 12 API, React 19 + TanStack Start web app and Flutter apps.",
    category_ids: ["Backend Development"],
    technology_ids: ["TypeScript", "Bun", "Laravel", "PostgreSQL"],
  },
];

// Create accomplishments for experiences
export const createAccomplishments = async (
  experienceMap: Record<string, string>,
) => {
  try {
    const { experienceAccomplishmentService } = await import(
      "../src/services/experienceAccomplishmentService"
    );

    const accomplishmentsData = [
      // Senior Frontend Developer accomplishments
      {
        experience_id: experienceMap["Lead Mobile Developer"],
        text: "Led a team of 3 developers to deliver a brand new mobile application for SchoolTry Tertiary within 4 months",
        order: 1,
      },
      {
        experience_id: experienceMap["Lead Mobile Developer"],
        text: "COntiniously maintaining the legacy K12 SchoolTry mobile application",
        order: 2,
      },
      {
        experience_id: experienceMap["Lead Mobile Developer"],
        text: "Resumed development of the v2 K12 SchoolTry mobile application",
        order: 3,
      },

      // Full Stack Developer accomplishments
      {
        experience_id: experienceMap["Mobile Developer"],
        text: "Squashed bugs and  Refactored which lead to improved performance and stability in the K12 SchoolTry mobile application.",
        order: 1,
      },
      {
        experience_id: experienceMap["Mobile Developer"],
        text: "Optimized application performance, reducing load times.",
        order: 2,
      },
      {
        experience_id: experienceMap["Mobile Developer"],
        text: "Started development of a new K12 mobile application for SchoolTry.",
        order: 3,
      },

      // Junior Web Developer accomplishments
      {
        experience_id: experienceMap["Software Engineer"],
        text: "Developed responsive UI components used across multiple projects",
        order: 1,
      },
      {
        experience_id: experienceMap["Software Engineer"],
        text: "Developed Monolithic and Microservices applications for various clients",
        order: 2,
      },
    ];

    const accomplishments = [];

    for (const data of accomplishmentsData) {
      // Make sure order is a valid number
      const accomplishmentData = {
        ...data,
        order: data.order || 0, // Ensure order is provided, default to 0 if missing
      };

      const created =
        await experienceAccomplishmentService.createAccomplishment(
          accomplishmentData,
        );
      accomplishments.push(created);
    }

    console.log(`Created ${accomplishments.length} experience accomplishments`);
    return accomplishments;
  } catch (error) {
    console.error("Error creating accomplishments:", error);
    throw error;
  }
};

// Change field names to match updated schema
export const seedExperiences = async () => {
  console.log("Seeding experiences...");

  try {
    const { experienceService } = await import(
      "../src/services/experienceService"
    );
    const { categoryService } = await import("../src/services/categoryService");
    const { technologyService } = await import(
      "../src/services/technologyService"
    );
    const { experienceAccomplishmentService } = await import(
      "../src/services/experienceAccomplishmentService"
    );

    // Get all categories and technologies first
    const [categories, technologies] = await Promise.all([
      categoryService.getCategories(),
      technologyService.getTechnologies(),
    ]);

    // Create maps for quick lookup
    const categoryMap = categories.reduce(
      (map, cat) => {
        map[cat.name] = cat.id;
        return map;
      },
      {} as Record<string, string>,
    );

    const techMap = technologies.reduce(
      (map, tech) => {
        map[tech.name] = tech.id;
        return map;
      },
      {} as Record<string, string>,
    );

    // Create experiences and store their IDs
    const experienceMap: Record<string, string> = {};

    for (const exp of experienceData) {
      const mappedExp = {
        ...exp,
        category_ids: exp.category_ids.map((cat) => categoryMap[cat]),
        technology_ids: exp.technology_ids.map((tech) => techMap[tech]),
      };

      const createdExp = await experienceService.createExperience(mappedExp);
      // Dropdowns reuse titles (two roles are both "Software Engineer"), so also key by company.
      experienceMap[exp.title] = experienceMap[exp.title] || createdExp.id;
      experienceMap[exp.company] = createdExp.id;
    }

    // Create accomplishments for each experience
    const accomplishments = [
      {
        experience_id: experienceMap["Lead Mobile Developer"],
        accomplishments: [
          "Led a team of 3 developers to deliver a brand new mobile application for SchoolTry Tertiary within 4 months",
          "Continuously maintaining the legacy K12 SchoolTry mobile application",
          "Resumed development of the v2 K12 SchoolTry mobile application",
        ],
      },
      {
        experience_id: experienceMap["Mobile Developer"],
        accomplishments: [
          "Squashed bugs and Refactored which lead to improved performance and stability",
          "Optimized application performance, reducing load times",
          "Started development of a new K12 mobile application for SchoolTry",
        ],
      },
      {
        experience_id: experienceMap["Software Engineer"],
        accomplishments: [
          "Developed responsive UI components used across multiple projects",
          "Developed Monolithic and Microservices applications for various clients",
          "Implemented CI/CD pipelines and automated deployment processes",
        ],
      },
      {
        experience_id: experienceMap["OneSecOS"],
        accomplishments: [
          "Architected a Laravel 13 monolith with a React 19 + Inertia dashboard and mandatory TOTP two-factor authentication for platform and corporate roles",
          "Shipped a Sanctum REST API powering the Flutter mobile app, with real-time updates over Laravel Reverb",
          "Own multi-tenant data isolation, role-based access and the production release at onesecos.com",
        ],
      },
      {
        experience_id: experienceMap["LivestockAI"],
        accomplishments: [
          "Built FarmOps as sole engineer (3,400+ commits): broiler cycles, catfish grow-outs and feed operations on FastAPI, TanStack and PostgreSQL",
          "Designed an immutable stock ledger and naira minor-unit accounting, backed by a 6,000+ test suite",
          "Shipped AI farm-manager assistants that draft feed orders and flag mortality trends for owner approval, plus offline-first field capture",
        ],
      },
      {
        experience_id: experienceMap["Eweko"],
        accomplishments: [
          "Top contributor on both repos: 700 commits on the Next.js frontend, 770 on the NestJS API",
          "Implemented farmer NIN verification end to end across the Next.js app and the NestJS backend",
          "Built marketplace, wallet and admin modules on a TypeORM feature-module monolith",
        ],
      },
      {
        experience_id: experienceMap["Projavi"],
        accomplishments: [
          "Designed the Laravel API: payments, subscriptions, promotions, notifications and admin tooling (340+ commits)",
          "Delivered the TypeScript web frontend and Flutter mobile app against one authenticated API",
          "Lead a small multidisciplinary team on shared backend and mobile architecture",
        ],
      },
      {
        experience_id: experienceMap["DeliveryNexus"],
        accomplishments: [
          "Built the platform solo: 1,800+ commits across the Laravel 12 API, TanStack Start web app and Flutter mobile apps",
          "Designed multi-tenant infrastructure covering 15+ verticals from retail to pharmacy to agriculture",
          "Own product, engineering and delivery since 2023",
        ],
      },
    ];

    // Create accomplishments
    for (const exp of accomplishments) {
      for (const [index, text] of exp.accomplishments.entries()) {
        await experienceAccomplishmentService.createAccomplishment({
          experience_id: exp.experience_id,
          text,
          order: index + 1,
        });
      }
    }

    console.log("Experiences and accomplishments seeded successfully!");
  } catch (error) {
    console.error("Error seeding experiences:", error);
    throw error;
  }
};
