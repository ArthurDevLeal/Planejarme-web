"use client";

import { MotionConfig } from "motion/react";
import { LandingCalculator } from "./calculator";
import { LandingAffiliates, LandingFaq, LandingFinalCta, LandingFooter, LandingPricing } from "./closing";
import { LandingHeader } from "./header";
import { LandingHero } from "./hero";
import { LandingSky } from "./sky";
import { LandingFeatures, LandingNight, LandingProblem } from "./story";

const sheet = "relative bg-card flex flex-col";

/**
 * A página é um dia de estudante: o céu fica fixo atrás e vai da manhã à noite com o scroll.
 * As folhas brancas passam por cima dele; o céu aparece no hero, na seção da noite e no fim.
 */
export function Landing() {
  return (
    <MotionConfig reducedMotion="user">
      <LandingSky />
      <LandingHeader />
      <main>
        <LandingHero />
        <div className={`${sheet} gap-24 rounded-t-[32px] rounded-b-[32px] pt-40 pb-24 sm:rounded-t-[48px] sm:rounded-b-[48px] sm:pt-56 lg:gap-32 lg:pt-72 lg:pb-32`}>
          <LandingCalculator />
          <LandingProblem />
          <LandingFeatures />
        </div>
        <LandingNight />
        <div className={`${sheet} gap-24 rounded-[32px] py-24 sm:rounded-[48px] lg:gap-32 lg:py-32`}>
          <LandingPricing />
          <LandingAffiliates />
          <LandingFaq />
        </div>
        <LandingFinalCta />
      </main>
      <LandingFooter />
    </MotionConfig>
  );
}
