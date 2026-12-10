// Services. Detail-page fields are optional: a page only renders the blocks that have content.
// process: list of step names (strings) or { title, text }. faqs: { question, answer }.
export const services = [
  {
    slug: "web-design",
    title: "Web Design",
    status: "published",
    order: 1,
    description:
      "Modern, clean, and conversion-focused UI/UX designs that make brands stand out.",
    image: "/webdesign.png",
    heroImage: "/webdesign.png",

    intro:
      "A website should do more than look good. It should communicate your brand, guide visitors, and make every interaction feel intentional.",

    overview:
      "I design digital experiences that balance visual character with usability. From the first impression to the smallest interaction, every element has a purpose. Whether you are building a new brand presence or improving an existing website, I create thoughtful interfaces that help your business stand out and make it easier for customers to take action.",

    offer: [
      "Website UI/UX Design",
      "Responsive Website Design",
      "Landing Page Design",
      "E-commerce Website Design",
      "Website Redesign",
      "Figma Design Systems"
    ],

    capabilities: [
      "User interface and experience design",
      "Wireframing and page structure",
      "Visual hierarchy and typography",
      "Responsive layouts",
      "E-commerce user experience",
      "Interactive prototypes",
      "Figma design systems",
      "Conversion-focused layouts"
    ],

    approach:
      "Good design starts with understanding, not decoration. I first learn about your business, your customers, and what you want your website to achieve. Then I build a visual direction that reflects your brand while keeping the experience simple and intuitive. Every layout, interaction, and visual decision is made with a clear purpose.",

    process: [
      "Research & Discovery",
      "Structure & Wireframes",
      "Visual Direction",
      "Interface Design",
      "Review & Refinement",
      "Developer Handoff"
    ],

    faqs: [
      {
        question: "How long does website design take?",
        answer:
          "A typical website design takes one to three weeks, depending on the number of pages, complexity, and feedback cycles."
      },
      {
        question: "Do you design websites for mobile devices?",
        answer:
          "Yes. Every website is designed with responsive layouts so the experience works across desktop, tablet, and mobile."
      },
      {
        question: "Will I receive the Figma source files?",
        answer:
          "Yes. The final approved designs and relevant Figma files can be handed over for development and future reference."
      },
      {
        question: "Can you redesign my existing website?",
        answer:
          "Yes. I can improve your existing website's visual design, structure, navigation, and user experience."
      },
      {
        question: "Do you also develop the designs?",
        answer:
          "Yes. I offer web development alongside design, so I can take your project from the initial concept to a working website."
      }
    ],

    projects: [
      "bluedart-express-dubai",
      "atelier-vayu",
      "nasar-al-masa",
      "solene-bodycare",
      "lumen-skin",
      "velvet-pour"
    ],

    seo: {
      title: "Website Design Services | UI/UX & Responsive Web Design",
      description:
        "Create a distinctive online presence with thoughtful UI/UX design, responsive layouts, and conversion-focused website experiences."
    }
  },

  {
    slug: "web-development",
    title: "Web Development",
    status: "published",
    order: 2,
    description:
      "Fast, scalable, and maintainable websites built with modern technologies.",
    image: "/webdev.png",
    heroImage: "/webdev.png",

    intro:
      "Thoughtful design deserves equally thoughtful development. I build websites that are fast, functional, and ready to grow with your business.",

    overview:
      "I turn ideas and designs into reliable digital products using modern web technologies. From business websites and custom dashboards to content management systems and web applications, my focus is on building solutions that are easy to use, maintain, and expand. Every project is developed with performance, responsiveness, and long-term flexibility in mind.",

    offer: [
      "Business Website Development",
      "Custom Web Application Development",
      "CMS & Admin Dashboard Development",
      "E-commerce Website Development",
      "API & Third-party Integrations",
      "Website Maintenance & Support"
    ],

    capabilities: [
      "Next.js and React development",
      "JavaScript development",
      "Responsive frontend development",
      "Backend development and integrations",
      "Database design and management",
      "Custom CMS development",
      "Admin dashboards and access control",
      "Performance optimisation",
      "Technical SEO implementation",
      "Website deployment and maintenance"
    ],

    approach:
      "I believe a website should be built around how a business actually operates. Before writing code, I understand the requirements, plan the architecture, and define how everything connects. I prioritise clean code, reusable components, security, and maintainability so your website remains manageable as your business evolves.",

    process: [
      "Requirements & Planning",
      "Architecture & Setup",
      "Frontend Development",
      "Backend Development",
      "Testing & Optimisation",
      "Deployment & Handover"
    ],

    faqs: [
      {
        question: "What technologies do you use?",
        answer:
          "I primarily work with React, Next.js, JavaScript, and modern database technologies, choosing the right stack based on project requirements."
      },
      {
        question: "Can you build a custom admin dashboard?",
        answer:
          "Yes. I build custom dashboards and CMS solutions that let business owners manage website content, products, services, and other business information."
      },
      {
        question: "Will my website work on mobile devices?",
        answer:
          "Yes. Websites are developed with responsive layouts and tested across different screen sizes."
      },
      {
        question: "Can I update my website without contacting a developer?",
        answer:
          "Yes. I can build a custom CMS or admin dashboard so you can manage supported website content yourself."
      },
      {
        question: "Do you provide website maintenance?",
        answer:
          "Yes. Maintenance can include technical updates, bug fixes, security improvements, and ongoing performance optimisation."
      }
    ],

    projects: [
      "bluedart-express-dubai",
      "ansee-beauty",
      "nasar-al-masa",
      "lumen-skin"
    ],

    seo: {
      title: "Web Development Services | Custom Websites & Web Applications",
      description:
        "Build fast, responsive, and scalable websites with modern web technologies, custom CMS solutions, and tailored web applications."
    }
  },

  {
    slug: "seo",
    title: "SEO",
    status: "published",
    order: 3,
    description:
      "Search-optimised websites designed to rank, convert, and scale organically.",
    image: "/seo.jpg",
    heroImage: "/seo.jpg",

    intro:
      "Being online is not enough. Your customers need to find you when they are searching for the products and services you offer.",

    overview:
      "Search engine optimisation helps your website become more visible to people actively looking for your services. I focus on the foundations that make a website easier for search engines to understand and easier for visitors to navigate. From technical improvements and on-page optimisation to content structure and local search visibility, I build an SEO foundation designed for sustainable organic growth.",

    offer: [
      "Technical SEO",
      "On-Page SEO",
      "Keyword Research",
      "Local SEO",
      "Content Optimisation",
      "SEO Audits"
    ],

    capabilities: [
      "Technical website audits",
      "Keyword research and mapping",
      "On-page optimisation",
      "Metadata and heading optimisation",
      "Internal linking structure",
      "Image optimisation",
      "Local SEO foundations",
      "XML sitemap configuration",
      "Robots.txt configuration",
      "Google Search Console setup"
    ],

    approach:
      "SEO is not about adding keywords everywhere or chasing short-term ranking tricks. It starts with understanding what your customers search for and making sure your website provides the right information. I focus on technical health, relevant content, clear site structure, and measurable improvements rather than making ranking guarantees.",

    process: [
      "Website Audit",
      "Keyword Research",
      "SEO Strategy",
      "On-Page Optimisation",
      "Technical Improvements",
      "Monitoring & Refinement"
    ],

    faqs: [
      {
        question: "How long does SEO take to show results?",
        answer:
          "SEO takes time. Initial improvements may become visible within a few months, but meaningful ranking and traffic growth often requires consistent work over six months or longer."
      },
      {
        question: "Can you guarantee first-page Google rankings?",
        answer:
          "No. Search rankings depend on many factors outside anyone's direct control. I focus on implementing sound SEO practices and improving your website's search visibility."
      },
      {
        question: "Do you provide SEO for new websites?",
        answer:
          "Yes. I can establish the technical and on-page SEO foundations during website development or optimise a website that is already live."
      },
      {
        question: "What is technical SEO?",
        answer:
          "Technical SEO focuses on how search engines crawl, understand, and index your website. It includes site structure, indexing, performance, mobile usability, and other technical factors."
      },
      {
        question: "Can you help my business rank locally?",
        answer:
          "Yes. Local SEO focuses on improving your visibility for location-based searches through relevant website content, local signals, and business information."
      }
    ],

    projects: [
      "bluedart-express-dubai"
    ],

    seo: {
      title: "SEO Services | Technical, On-Page & Local SEO",
      description:
        "Improve organic search visibility with technical SEO, keyword research, on-page optimisation, and a stronger website structure."
    }
  },

  {
    slug: "shopify-development",
    title: "Shopify Development",
    status: "published",
    order: 4,
    description:
      "Custom Shopify stores with thoughtful design, apps, and payment integrations for e-commerce success.",
    image: "/shopify.png",
    heroImage: "/shopify.png",

    intro:
      "Your online store should feel like your brand, not another generic template. I build Shopify experiences that make products stand out and shopping feel effortless.",

    overview:
      "I create Shopify storefronts that combine brand-led design with the functionality needed to run an online business. From customising existing themes to building flexible storefront experiences, I focus on product presentation, intuitive navigation, and a smooth purchasing journey. The result is a store that looks distinctive while keeping day-to-day management straightforward for its owner.",

    offer: [
      "Shopify Store Setup",
      "Custom Shopify Theme Development",
      "Shopify Storefront Design",
      "Product & Collection Setup",
      "Shopify Apps & Integrations",
      "Payment & Checkout Configuration"
    ],

    capabilities: [
      "Shopify store configuration",
      "Liquid theme development",
      "Custom Shopify sections",
      "Theme templates and JSON templates",
      "Reusable theme blocks",
      "Product and collection templates",
      "Responsive storefront development",
      "Shopify app integrations",
      "Payment gateway configuration",
      "Store performance optimisation"
    ],

    approach:
      "A successful online store needs more than attractive product images. It needs a clear product structure, intuitive navigation, a reliable shopping experience, and an interface that reflects the brand. I focus on balancing visual quality with practical store management, giving owners the flexibility to update their storefront without depending on a developer for every small change.",

    process: [
      "Store Discovery",
      "Store Structure",
      "Visual Design",
      "Theme Development",
      "Store Configuration",
      "Testing & Launch"
    ],

    faqs: [
      {
        question: "Do I need an existing Shopify account?",
        answer:
          "You can provide an existing Shopify account or create a new one. I can help configure the store as part of the project."
      },
      {
        question: "Can you customise an existing Shopify theme?",
        answer:
          "Yes. I can customise an existing theme or develop a more tailored storefront based on your requirements."
      },
      {
        question: "Can I manage products and orders myself?",
        answer:
          "Yes. Shopify provides an admin dashboard where you can manage products, pricing, inventory, customers, and orders."
      },
      {
        question: "Can I customise the homepage after launch?",
        answer:
          "Yes. I can build reusable sections and configurable theme settings so you can update supported homepage content through the Shopify theme editor."
      },
      {
        question: "Can you integrate payment gateways and shipping apps?",
        answer:
          "Yes. I can configure supported payment providers, shipping options, and relevant third-party apps depending on your location and business requirements."
      }
    ],

    projects: [
      "atelier-vayu",
      "solene-bodycare"
    ],

    seo: {
      title: "Shopify Development | Custom Shopify Store Design",
      description:
        "Launch a distinctive Shopify store with custom theme development, responsive storefronts, product setup, and e-commerce integrations."
    }
  }
];
