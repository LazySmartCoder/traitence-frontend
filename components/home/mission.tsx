"use client"

import Image from "next/image"
import { motion, useScroll, useTransform } from "motion/react"
import { Fragment, useRef } from "react"

const MISSION_IMAGE =
  "https://images.unsplash.com/photo-1728218948405-d749e7d1851e?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"

const MISSION_TITLE =
  "Scientifically informed assessments, made accessible to everyone — showcase your strengths on your résumé or LinkedIn."

function MissionTitle() {
  return (
    <motion.h2
      id="mission-title"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.4 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.03 } } }}
      className="text-balance text-2xl font-semibold leading-tight tracking-tight md:text-3xl lg:text-4xl"
    >
      {MISSION_TITLE.split(" ").map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <motion.span
            variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={
              /^(résumé|LinkedIn)/i.test(word)
                ? "inline-block text-primary"
                : "inline-block"
            }
          >
            {word}
          </motion.span>{" "}
        </Fragment>
      ))}
    </motion.h2>
  )
}

export function Mission() {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] })
  const imageY = useTransform(scrollYProgress, [0, 1], ["-9%", "9%"])
  const textY = useTransform(scrollYProgress, [0, 1], [24, -24])

  return (
    <section ref={sectionRef} aria-labelledby="mission-title" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
      <div className="relative overflow-hidden rounded-3xl bg-card">
        <div className="grid lg:grid-cols-2">
          <motion.div
            style={{ y: textY }}
            className="relative z-10 flex flex-col justify-center gap-6 p-8 md:p-12 lg:p-14"
          >
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground"            >
              Our Mission
            </span>
            <MissionTitle />
            <p className="max-w-prose text-pretty leading-relaxed text-muted-foreground">
              Our mission is to make scientifically informed personality and behavioural assessments accessible to everyone.
              Gain meaningful insights into your abilities, with scores designed to reflect professional assessment standards.
            </p>
          </motion.div>

          <div className="relative min-h-64 overflow-hidden lg:min-h-[30rem]">
            <motion.div style={{ y: imageY }} className="absolute inset-0 scale-125">
              <Image
                src={MISSION_IMAGE}
                alt="A person reflecting while exploring their results"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </motion.div>
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-card/40 to-transparent lg:from-card/30" />
          </div>
        </div>
      </div>
    </section>
  )
}
