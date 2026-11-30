import React from "react";

function ensureUrl(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `https://${url}`;
}

function LeetCodeIcon({ size = 15 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="#FFA116"
      style={{ display: "inline-block", flexShrink: 0 }}
    >
      <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 4.818 3.662 5.895 5.895 0 0 0 3.343-.79 5.68 5.68 0 0 0 2.175-2.541l3.901-4.17 3.872-4.145A1.37 1.37 0 0 0 22 7.5a1.369 1.369 0 0 0-.412-.973l-7.144-6.089A1.376 1.376 0 0 0 13.483 0zm.006 2.802 5.846 4.98-3.153 3.376-5.845-4.981 3.152-3.375zm-6.95 6.745 5.845 4.981-3.152 3.375a3.17 3.17 0 0 1-1.217 1.417 3.284 3.284 0 0 1-1.865.44 3.31 3.31 0 0 1-2.69-2.043 3.09 3.09 0 0 1-.194-.567 3.085 3.085 0 0 1-.035-1.319c.045-.236.126-.466.24-.68a2.94 2.94 0 0 1 .674-1.176l2.394-2.563zM15.485 18a1.5 1.5 0 0 0-1.5 1.5c0 .828.672 1.5 1.5 1.5h6.015a1.5 1.5 0 1 0 0-3h-6.015z" />
    </svg>
  );
}

export default function SocialLinks({
  githubUsername,
  linkedinUrl,
  xUrl,
  leetcodeUrl,
  leetcodeUsername,
}) {
  const cleanGithub = (githubUsername || "")
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/\/.*$/, "")
    .replace(/^@/, "");

  const cleanLeetcode = (leetcodeUsername || "")
    .trim()
    .replace(/^https?:\/\/(www\.)?leetcode\.com\/(u\/)?/i, "")
    .replace(/\/.*$/, "")
    .replace(/^@/, "");

  const resolvedLeetcodeHref = cleanLeetcode
    ? `https://leetcode.com/u/${cleanLeetcode}`
    : leetcodeUrl
      ? ensureUrl(leetcodeUrl)
      : "";

  const links = [
    cleanGithub && {
      label: "GitHub",
      href: `https://github.com/${cleanGithub}`,
      icon: "devicon-github-original",
      isSvg: false,
    },
    (cleanLeetcode || leetcodeUrl) && {
      label: "LeetCode",
      href: resolvedLeetcodeHref,
      isSvg: true,
      svg: <LeetCodeIcon size={15} />,
    },
    linkedinUrl && {
      label: "LinkedIn",
      href: ensureUrl(linkedinUrl),
      icon: "devicon-linkedin-plain",
      isSvg: false,
    },
    xUrl && {
      label: "X",
      href: ensureUrl(xUrl),
      icon: "devicon-twitter-original",
      isSvg: false,
    },
  ].filter(Boolean);

  if (!links.length) return null;

  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noreferrer"
          className="pl-link-chip"
          style={{ padding: "6px 12px", fontSize: 13 }}
        >
          {link.isSvg ? (
            link.svg
          ) : (
            <i
              className={link.icon}
              style={{
                fontSize: 14,
                display: "inline-flex",
                alignItems: "center",
              }}
            />
          )}
          <span>{link.label}</span>
        </a>
      ))}
    </div>
  );
}
