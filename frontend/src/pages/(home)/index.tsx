// The home page. Each part of the page is its own small component, in the order you see them.
import { createFileRoute, Link } from '@tanstack/react-router'
import { buttonStyle } from '../../components/shared/Button'
import { HomeGames } from '../../components/home/HomeGames'
import { HomeSquad } from '../../components/home/HomeSquad'
import { HomeTournaments } from '../../components/home/HomeTournaments'
import { RefundCalculator } from '../../components/home/RefundCalculator'
import { SlotBoard } from '../../components/booking/SlotBoard'
import { useData } from '../../services/useData'
import type { Game } from '../../types'

export const Route = createFileRoute('/(home)/')({ component: Page })

function Page() {
  // Two parts need the games, so they are loaded once here
  const { data: games, error, reload } = useData<Game[]>('/games')

  return (
    <>
      <Hero />
      <HomeSquad games={games} />
      <HomeGames games={games} error={error} onRetry={reload} />
      <HomeTournaments />
      <RefundCalculator />
      <Visit />
    </>
  )
}

// The yellow top. The menu above it is yellow too, so they look like one area.
// Computer: text and photo on the left, slot board on the right. Phone: text, board, photo.
function Hero() {
  return (
    <section className="grid bg-brand lg:grid-cols-[minmax(0,1fr)_minmax(0,640px)] lg:grid-rows-[auto_1fr] lg:gap-x-[clamp(32px,5vw,80px)]">
      <div className="px-[clamp(16px,5vw,80px)] pt-4 pb-8 lg:pt-7 lg:pr-0 lg:pb-9">
        <h1 className="text-[length:clamp(42px,5.2vw,80px)] leading-[1.02]">Book your seat before you leave home</h1>
        <p className="mt-4 max-w-[36ch] text-[19px] leading-snug sm:text-[21px]">
          Pick a time, pay online, and your PC or PS5 is waiting when you walk in.
        </p>
      </div>

      <div className="mx-3 mb-8 self-start rounded-panel bg-white p-3.5 sm:mx-[clamp(16px,5vw,80px)] sm:p-6 lg:row-span-2 lg:mt-7 lg:mb-14 lg:ml-0">
        <SlotBoard />
      </div>

      <img
        src="/photos/hero.jpg"
        alt="Two friends in headsets playing side by side on café PCs"
        className="h-[300px] w-full object-cover object-[70%_50%] lg:h-full lg:max-h-[460px] lg:min-h-[300px] lg:self-end"
      />
    </section>
  )
}

// The end of the page. The minus margin closes the white gap above the footer.
function Visit() {
  return (
    <section className="-mb-20 grid bg-brand lg:grid-cols-2">
      <img
        src="/photos/counter.jpg"
        alt="Service counter and long wooden table inside a gaming café"
        loading="lazy"
        className="h-[260px] w-full object-cover lg:h-[400px]"
      />
      <div className="self-center px-[clamp(16px,5vw,80px)] py-12">
        <h2 className="text-[clamp(32px,3.6vw,54px)]">Come and play</h2>
        <p className="mt-4 mb-6 max-w-[36ch] text-[21px] leading-snug">
          20 gaming PCs, 6 PS5 seats and 2 squad rooms in the middle of Dhanmondi.
        </p>
        <Link to="/book" className={buttonStyle()}>Book a seat</Link>
      </div>
    </section>
  )
}
