require("dotenv/config");
const prisma = require("../src/config/db");
const bcrypt = require("bcrypt");

async function main() {
  console.log("Seeding Peerlist CohortX community data...");

  const defaultPassword = await bcrypt.hash("CohortX2026!", 10);

  const usersData = [
    {
      username: "arjunmehta",
      email: "arjun@cohortx.local",
      bio: "Fullstack builder • Crafting distributed systems and open-source tooling.",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=faces",
      githubUsername: "arjunmehta",
      linkedinUrl: "https://linkedin.com/in/arjunmehta",
      xUrl: "https://x.com/arjunmehta",
      leetcodeUsername: "arjun_dev",
      leetcodeUrl: "https://leetcode.com/arjun_dev",
      password: defaultPassword,
    },
    {
      username: "priyasharma",
      email: "priya@cohortx.local",
      bio: "Frontend engineer & UI designer • Obsessed with typography, animations & micro-interactions.",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=faces",
      githubUsername: "priyacodes",
      linkedinUrl: "https://linkedin.com/in/priyasharma",
      xUrl: "https://x.com/priyacodes",
      leetcodeUsername: "priya_algo",
      leetcodeUrl: "https://leetcode.com/priya_algo",
      password: defaultPassword,
    },
    {
      username: "mayachen",
      email: "maya@cohortx.local",
      bio: "AI systems engineer building agent swarms & real-time canvas tools.",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&h=200&fit=crop&crop=faces",
      githubUsername: "mayachen",
      linkedinUrl: "https://linkedin.com/in/mayachen",
      xUrl: "https://x.com/mayachen",
      leetcodeUsername: "maya_c",
      leetcodeUrl: "https://leetcode.com/maya_c",
      password: defaultPassword,
    },
    {
      username: "devpatel",
      email: "dev@cohortx.local",
      bio: "Rust & Go enthusiast • Building low-latency streaming infrastructure.",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=faces",
      githubUsername: "devpatel",
      linkedinUrl: "https://linkedin.com/in/devpatel",
      xUrl: "https://x.com/devpatel",
      leetcodeUsername: "dev_rust",
      leetcodeUrl: "https://leetcode.com/dev_rust",
      password: defaultPassword,
    },
  ];

  const createdUsers = [];
  for (const u of usersData) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (!existing) {
      const created = await prisma.user.create({ data: u });
      createdUsers.push(created);
    } else {
      createdUsers.push(existing);
    }
  }

  const [arjun, priya, maya, dev] = createdUsers;

  const projectsData = [
    {
      title: "PulseFlow - Realtime Observability for Distributed Agents",
      description: "An open-source telemetry dashboard for microservices and AI agent teams. Stream traces, inspect execution graphs, and get latency alerts in under 5ms.",
      githubUrl: "https://github.com/arjunmehta/pulseflow",
      demoUrl: "https://pulseflow.dev",
      mediaUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&auto=format&fit=crop&q=80",
      mediaType: "image",
      authorId: arjun.id,
    },
    {
      title: "HyperCanvas - Collaborative Motion & Wireframe Studio",
      description: "Design reactive layouts, simulate micro-interactions, and generate clean Tailwind CSS components directly from infinite spatial canvas boards.",
      githubUrl: "https://github.com/priyacodes/hypercanvas",
      demoUrl: "https://hypercanvas.app",
      mediaUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80",
      mediaType: "image",
      authorId: priya.id,
    },
    {
      title: "NeuroForge - Offline Neural Semantic Search Engine",
      description: "Embedded vector index running entirely in WebAssembly with zero server dependencies. Search 500k documents client-side at 60fps.",
      githubUrl: "https://github.com/mayachen/neuroforge",
      demoUrl: "https://neuroforge.ai",
      mediaUrl: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&auto=format&fit=crop&q=80",
      mediaType: "image",
      authorId: maya.id,
    },
    {
      title: "TurboStream - Ultra low-latency WebRTC Audio/Video Gateway",
      description: "Built in Rust with tokio and libdatachannel. Enables instant peer-to-peer room pairing, sub-40ms spatial voice, and live coding sessions.",
      githubUrl: "https://github.com/devpatel/turbostream",
      demoUrl: "https://turbostream.live",
      mediaUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80",
      mediaType: "image",
      authorId: dev.id,
    },
  ];

  for (const p of projectsData) {
    const existing = await prisma.project.findFirst({ where: { title: p.title } });
    let project = existing;
    if (!existing) {
      project = await prisma.project.create({ data: p });
    }

    // Add upvotes
    for (const u of createdUsers) {
      const liked = await prisma.like.findUnique({
        where: { userId_projectId: { userId: u.id, projectId: project.id } },
      });
      if (!liked) {
        await prisma.like.create({
          data: { userId: u.id, projectId: project.id },
        });
      }
    }

    // Add sample comment
    const commentCount = await prisma.comment.count({ where: { projectId: project.id } });
    if (commentCount === 0) {
      await prisma.comment.create({
        data: {
          content: "Incredible launch! Love the minimalist architecture and crisp UX.",
          userId: priya.id,
          projectId: project.id,
        },
      });
      await prisma.comment.create({
        data: {
          content: "Upvoted! Are you planning to add WebSocket support for real-time sync?",
          userId: dev.id,
          projectId: project.id,
        },
      });
    }
  }

  // Create active live room
  const existingLive = await prisma.live.findFirst({ where: { isLive: true } });
  if (!existingLive) {
    await prisma.live.create({
      data: {
        title: "Peerlist Architecture & Live Code Review",
        description: "Reviewing pull requests, discussing schema designs, and testing low-latency WebSockets live.",
        viewerCount: 14,
        isLive: true,
        hostId: arjun.id,
      },
    });
  }

  console.log("Seeding completed successfully! 4 users, 4 projects, comments, and upvotes created.");
}

main()
  .catch((e) => {
    console.error("Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
