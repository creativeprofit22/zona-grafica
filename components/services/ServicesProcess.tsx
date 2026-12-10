"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import styles from "./ServicesProcess.module.css";

gsap.registerPlugin(ScrollTrigger);

const steps = [
  { number: "01", key: "listen" },
  { number: "02", key: "research" },
  { number: "03", key: "create" },
  { number: "04", key: "deliver" },
] as const;

export default function ServicesProcess() {
  const t = useTranslations("services");
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const line = section.querySelector(`.${styles.list}`) as HTMLElement;
      const stepEls = section.querySelectorAll(`.${styles.step}`);

      // Animate the timeline line (scaleY 0→1) via CSS custom property
      gsap.fromTo(
        line,
        { "--line-scale": 0 },
        {
          "--line-scale": 1,
          ease: "none",
          scrollTrigger: {
            trigger: line,
            start: "top 80%",
            end: "bottom 60%",
            scrub: 0.5,
          },
        },
      );

      // Sequential dot reveals + content slide-in
      stepEls.forEach((step, i) => {
        gsap.to(step, {
          "--dot-opacity": 1,
          "--dot-scale": 1,
          duration: 0.4,
          ease: "back.out(2)",
          scrollTrigger: {
            trigger: step,
            start: "top 75%",
            toggleActions: "play none none none",
          },
          delay: i * 0.05,
        });

        // Content slide up
        const content = step.querySelector(`.${styles.stepContent}`);
        if (content) {
          gsap.fromTo(
            content,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: "power3.out",
              scrollTrigger: {
                trigger: step,
                start: "top 75%",
                toggleActions: "play none none none",
              },
              delay: i * 0.05 + 0.15,
            },
          );
        }
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className={styles.section} data-theme="cream">
      <div className={styles.inner}>
        <div className={styles.header}>
          <span className={styles.label}>{t("processLabel")}</span>
          <h2 className={styles.title}>{t("processTitle")}</h2>
        </div>

        <ol className={styles.list}>
          {steps.map((step) => (
            <li key={step.number} className={styles.step}>
              <div className={styles.stepContent}>
                <div className={styles.stepHeader}>
                  <span className={styles.stepNumber}>{step.number}</span>
                  <h3 className={styles.stepTitle}>
                    {t(`steps.${step.key}.title`)}
                  </h3>
                </div>
                <p className={styles.stepDescription}>
                  {t(`steps.${step.key}.description`)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
