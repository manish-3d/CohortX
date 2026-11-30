// Devicon-backed + crisp tech stack logo definitions for LogoCloudSwap
export const LOGOS = [
  {
    name: "React",
    color: "#61DAFB",
    Icon: ({ className, style, ...props }) => (
      <i
        className={`devicon-react-original colored ${className || ""}`}
        style={{ fontSize: "30px", lineHeight: 1, ...style }}
        {...props}
      />
    ),
  },
  {
    name: "Next.js",
    color: "currentColor",
    Icon: ({ className, style, ...props }) => (
      <i
        className={`devicon-nextjs-plain ${className || ""}`}
        style={{ fontSize: "30px", lineHeight: 1, ...style }}
        {...props}
      />
    ),
  },
  {
    name: "TypeScript",
    color: "#3178C6",
    Icon: ({ className, style, ...props }) => (
      <i
        className={`devicon-typescript-plain colored ${className || ""}`}
        style={{ fontSize: "30px", lineHeight: 1, ...style }}
        {...props}
      />
    ),
  },
  {
    name: "Node.js",
    color: "#339933",
    Icon: ({ className, style, ...props }) => (
      <i
        className={`devicon-nodejs-plain colored ${className || ""}`}
        style={{ fontSize: "30px", lineHeight: 1, ...style }}
        {...props}
      />
    ),
  },
  {
    name: "PostgreSQL",
    color: "#4169E1",
    Icon: ({ className, style, ...props }) => (
      <i
        className={`devicon-postgresql-plain colored ${className || ""}`}
        style={{ fontSize: "30px", lineHeight: 1, ...style }}
        {...props}
      />
    ),
  },
  {
    name: "Prisma",
    color: "currentColor",
    Icon: ({ className, style, ...props }) => (
      <i
        className={`devicon-prisma-original ${className || ""}`}
        style={{ fontSize: "30px", lineHeight: 1, ...style }}
        {...props}
      />
    ),
  },
  {
    name: "Docker",
    color: "#2496ED",
    Icon: ({ className, style, ...props }) => (
      <i
        className={`devicon-docker-plain colored ${className || ""}`}
        style={{ fontSize: "30px", lineHeight: 1, ...style }}
        {...props}
      />
    ),
  },
  {
    name: "Kubernetes",
    color: "#326CE5",
    Icon: ({ className, style, ...props }) => (
      <i
        className={`devicon-kubernetes-plain colored ${className || ""}`}
        style={{ fontSize: "30px", lineHeight: 1, ...style }}
        {...props}
      />
    ),
  },
  {
    name: "GraphQL",
    color: "#E10098",
    Icon: ({ className, style, ...props }) => (
      <i
        className={`devicon-graphql-plain colored ${className || ""}`}
        style={{ fontSize: "30px", lineHeight: 1, ...style }}
        {...props}
      />
    ),
  },
  {
    name: "Rust",
    color: "currentColor",
    Icon: ({ className, style, ...props }) => (
      <i
        className={`devicon-rust-original ${className || ""}`}
        style={{ fontSize: "30px", lineHeight: 1, ...style }}
        {...props}
      />
    ),
  },
  {
    name: "Python",
    color: "#3776AB",
    Icon: ({ className, style, ...props }) => (
      <i
        className={`devicon-python-plain colored ${className || ""}`}
        style={{ fontSize: "30px", lineHeight: 1, ...style }}
        {...props}
      />
    ),
  },
  {
    name: "AWS",
    color: "#FF9900",
    Icon: ({ className, style, ...props }) => (
      <i
        className={`devicon-amazonwebservices-plain-wordmark colored ${className || ""}`}
        style={{ fontSize: "30px", lineHeight: 1, ...style }}
        {...props}
      />
    ),
  },
];
