export interface WorkItem {
  id: string | number;
  title: string;
  description: string;
  category: string;
  tools: string;
  image: string;
  alt?: string;
  width?: number;
  height?: number;
  video?: string;
  link?: string;
}

export const workData: WorkItem[] = [
  {
    id: 1,
    title: "Hospital Management System (HMS)",
    description: "An integrated, real-time healthcare management platform that streamlines hospital operations, including appointment scheduling, patient management, smart queues, laboratory services, surgery scheduling, and financial administration through role-based dashboards.",
    category: "Full Stack",
    tools: "React, Node.js, Express, MongoDB",
    image: "/images/hms.webp",
    alt: "Dashboard of the Hospital Management System web app built with React, Node.js and MongoDB",
    width: 1280,
    height: 832,
    video: "",
    link: "https://github.com/Damiduuofc/Care101",
  },
  {
    id: 2,
    title: "Rotaract Club of KDUSC - Official Website",
    description: "The official digital platform of the Rotaract Club of KDUSC, designed to strengthen its online presence, showcase community service initiatives, introduce club leadership, and share newsletters with members and the wider community.",
    category: "Official Website",
    tools: "ViteJS, JavaScript",
    image: "/images/rotaract-website.webp",
    alt: "Home page of the Rotaract Club of KDUSC official website",
    width: 1600,
    height: 950,
    video: "",
    link: "https://rac-kdusc.vercel.app",
  },
  {
    id: 3,
    title: "The Viyana Cafe - Official Website",
    description: "A digital platform for The Viyana Cafe and Family Restaurant, designed to enhance its online presence and customer experience through menu exploration, food delivery access, and catering service inquiries.",
    category: "Official Website",
    tools: "Next.js, JavaScript",
    image: "/images/the_viyana_cafe.webp",
    alt: "Home page of The Viyana Cafe restaurant website built with Next.js",
    width: 1600,
    height: 950,
    video: "",
    link: "https://viyanarestaurant.com",
  },
  {
    id: 4,
    title: "Care101 Health App",
    description: "A connected digital healthcare application that bridges the gap between patients and doctors through real-time appointment booking, live queue updates, digital medical records, consultation management, and integrated healthcare services.",
    category: "Full Stack / MERN",
    tools: "Expo, Node.js, MongoDB, Express",
    image: "/images/care101.webp",
    alt: "Care101 health app screens built on the MERN stack",
    width: 1440,
    height: 1024,
    link: "https://github.com/Damiduuofc/Care101",
  },
  {
    id: 5,
    title: "Care101 UI/UX Design",
    description: "A user-centered healthcare design project focused on simplifying complex medical workflows through research-informed interfaces, intuitive navigation, and interactive prototypes tailored to patients and healthcare professionals.",
    category: "UI/UX Design",
    tools: "Figma, User Research, Prototyping",
    image: "/images/care101-uiux.webp",
    alt: "Care101 UI/UX design mockups in Figma",
    width: 1600,
    height: 935,
    link: "https://www.figma.com/design/NnaEqaLp8KL1wP1SHTpiSX/Care-101-Project?node-id=0-1&t=er8SB4pIsOSQ1tfa-1",
  },
  {
    id: 6,
    title: "Coffee & Joy Café Website",
    description: "A modern café website that combines visual storytelling, clean interface design, and intuitive navigation to establish a digital brand presence and deliver an engaging menu-browsing experience.",
    category: "Frontend",
    tools: "React, Next.js, Tailwind CSS",
    image: "/images/coffee-joy.webp",
    alt: "Coffee & Joy café website landing page built with Next.js and Tailwind CSS",
    width: 1600,
    height: 946,
    link: "https://github.com/Damiduuofc/coffee_and_Joy",
  },
  {
    id: 7,
    title: "Student Management System",
    description: "A database-driven desktop application designed to simplify academic record management through structured student data storage, record creation, search, and modification using Java and MySQL.",
    category: "Backend / CRUD System",
    tools: "Java, MySQL, JDBC",
    image: "/images/student-system.webp",
    alt: "Student Management System desktop interface built with Java and MySQL",
    width: 1600,
    height: 891,
    link: "https://github.com/Damiduuofc/Student_Management_System",
  },
  {
    id: 8,
    title: "KDU MiniMart POS System",
    description: "A desktop-based point-of-sale system developed for KDU MiniMart to streamline retail checkout operations, automate transaction calculations, and maintain structured sales records through an integrated database.",
    category: "Desktop Application",
    tools: "Electron, Node.js, HTML, MySQL, CSS",
    image: "/images/kdu-minimart-pos.webp",
    alt: "KDU MiniMart point-of-sale app built with Electron and MySQL",
    width: 1600,
    height: 1041,
    link: "https://github.com/Damiduuofc/KDU-MINI-MART-POS-SYSTEM",
  },
  {
    id: 9,
    title: "Super Mario Run — DSA Edition",
    description: "A 2D platformer that bridges game development and computer science fundamentals by applying custom-built data structures and algorithmic concepts within an interactive Java-based gaming environment powered by libGDX.",
    category: "Game Development / DSA",
    tools: "Java 21, libGDX, LWJGL3, Gradle, JUnit 5",
    image: "/images/super-mario-dsa.webp",
    alt: "Super Mario Run DSA Edition, a 2D Java platformer built with libGDX using hand-written data structures",
    width: 1600,
    height: 1041,
    link: "https://github.com/Damiduuofc/Super-Mario-Run-DSA-Edition",
  }
];