"use client";

import Image from "next/image";
import { motion, Variants } from "framer-motion";
import { Code, Award, Globe, FileText, ArrowUpRight } from "lucide-react";

/* ================== ANIMATION ================== */

const container: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.16,
    },
  },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 35, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 1,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const slideLeft: Variants = {
  hidden: { opacity: 0, x: 70, rotate: 2 },
  show: {
    opacity: 1,
    x: 0,
    rotate: 0,
    transition: {
      duration: 1.2,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const pop: Variants = {
  hidden: { opacity: 0, scale: 0.92, y: 25 },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.85,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

/* ================== COMPONENT ================== */

interface AboutProps {
  projectCount: number;
  certificateCount: number;
}

export default function About({
  projectCount,
  certificateCount,
}: AboutProps) {
  const scrollToPortfolio = () => {
    const el = document.getElementById("portfolio");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const stats = [
    {
      icon: <Award size={16} />,
      value: String(certificateCount),
      title: "CERTIFICATES",
    },
    {
      icon: <Code size={16} />,
      value: String(projectCount),
      title: "PROJECTS",
    },
    {
      icon: <Globe size={16} />,
      value: String(projectCount + certificateCount),
      title: "COMPLETED WORKS",
    },
  ];

  return (
    <section
      id="about"
      className="min-h-screen flex items-start px-6 pt-[60px] pb-[30px] md:pt-[80px] md:pr-[60px] md:pb-[30px] md:pl-[120px]"
    >
      <div className="w-full">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10">
          {/* LEFT */}
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="w-full max-w-[600px] min-w-0 text-left"
          >
            <motion.div variants={fadeUp} className="mb-4">
              <span
                style={{
                  fontFamily: "var(--font-dm-mono), monospace",
                  fontSize: 12,
                  color: "var(--text-muted)",
                  letterSpacing: "0.2em",
                }}
              >
                ABOUT ME
              </span>
            </motion.div>

            <motion.div variants={fadeUp}>
              <div
                className="text-[32px] md:text-[clamp(32px,5vw,46px)] font-extrabold leading-[1.03] text-left"
                style={{ color: "var(--text-primary)" }}
              >
                <div>Sanjay</div>
                <div>Ramamoorthy</div>
              </div>
            </motion.div>

            <motion.div
              variants={{
                hidden: { opacity: 0, y: 40 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: {
                    duration: 1.1,
                    delay: 0.2,
                  },
                },
              }}
              className="mt-5 w-full max-w-[540px] flex flex-col gap-4 text-left font-normal text-[14px] sm:text-[15px] leading-[1.75]"
              style={{ color: "var(--text-secondary)" }}
            >
              <p className="w-full text-left font-normal m-0 p-0">
                I am a Pre-Final Year Computer Science and Engineering student
                with a strong interest in Cloud Computing, DevOps, and Software
                Development.
              </p>
              <p className="w-full text-left font-normal m-0 p-0">
                I enjoy exploring emerging technologies, understanding how
                modern applications and cloud infrastructure work, and building
                practical solutions to real-world problems. My technical
                interests include Python programming, Linux, Git, cloud
                platforms, and automation.
              </p>
              <p className="w-full text-left font-normal m-0 p-0">
                Beyond development, I have an interest in UI/UX design and video
                editing, which allows me to combine technical knowledge with
                creativity.
              </p>
              <p className="w-full text-left font-normal m-0 p-0">
                I am continuously expanding my technical skills through hands-on
                projects, practical learning, and exploring new technologies,
                with the goal of building a career in Cloud and DevOps
                Engineering.
              </p>
            </motion.div>

            {/* QUOTE */}
            <motion.div
              variants={{
                hidden: { opacity: 0, scale: 0.94 },
                show: {
                  opacity: 1,
                  scale: 1,
                  transition: {
                    duration: 0.9,
                    delay: 0.3,
                  },
                },
              }}
              style={{
                marginTop: 18,
                padding: "12px 25px",
                borderRadius: 10,
                border: "1px solid var(--border)",
                background: "var(--bg-card)",
                fontSize: 12,
                fontStyle: "italic",
                display: "inline-block",
                width: "fit-content",
              }}
            >
              “Turning ideas into clean, modern, and meaningful digital
              experiences.”
            </motion.div>

            {/* BUTTONS */}
            <motion.div
              variants={fadeUp}
              style={{
                display: "flex",
                gap: 10,
                marginTop: 18,
                flexWrap: "wrap",
              }}
            >
              {/* DOWNLOAD CV */}
              <a
                href="https://drive.google.com/file/d/1big4UuHGrHem4lkL5BmCAApgZKoSYpZ8/view?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: "none" }}
              >
                <button className="flex items-center gap-1.5 px-[18px] py-[10px] rounded-lg border border-white bg-white text-black text-[13px] font-semibold cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.03] hover:opacity-90">
                  <FileText size={14} />
                  Download CV
                </button>
              </a>

              {/* VIEW PROJECTS */}
              <button
                onClick={scrollToPortfolio}
                className="flex items-center gap-1.5 px-[18px] py-[10px] rounded-lg border border-white bg-transparent text-white text-[13px] font-semibold cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.03] hover:opacity-85"
              >
                <ArrowUpRight size={14} />
                View Projects
              </button>
            </motion.div>
          </motion.div>

          {/* IMAGE */}
          <motion.div
            variants={slideLeft}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="w-full lg:w-[42%] flex justify-center lg:justify-end mt-6 lg:mt-0 shrink-0"
          >
            <div
              className="p-3 rounded-full border border-[var(--border)] lg:-translate-x-[60px] xl:-translate-x-[80px]"
            >
              <Image
                src="/assets/PP.png"
                alt="Sanjay Ramamoorthy profile"
                width={240}
                height={240}
                className="w-[180px] h-[180px] md:w-[240px] md:h-[240px] rounded-full object-cover block"
              />
            </div>
          </motion.div>
        </div>

        {/* CARDS */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-[18px] mt-9"
        >
          {stats.map((item, i) => (
            <motion.div
              key={i}
              variants={pop}
              whileHover={{ scale: 1.03 }}
              onClick={scrollToPortfolio}
              style={{
                position: "relative",
                padding: 18,
                borderRadius: 16,
                border: "1px solid var(--border)",
                background: "var(--bg-card)",
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  border: "1px solid var(--border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 10,
                }}
              >
                {item.icon}
              </div>

              <div
                style={{
                  position: "absolute",
                  top: 16,
                  right: 16,
                  fontSize: 18,
                  fontWeight: 700,
                }}
              >
                {item.value}
              </div>

              <div
                style={{
                  fontSize: 11,
                  letterSpacing: "0.08em",
                }}
              >
                {item.title}
              </div>

              <div
                style={{
                  position: "absolute",
                  bottom: 14,
                  right: 14,
                }}
              >
                <ArrowUpRight size={15} />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
