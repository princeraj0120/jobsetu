import { useEffect, useState } from 'react'
import api from '../services/api'
import Hero from '../components/Hero'
import JobSection from '../components/JobSection'
import CategorySection from '../components/CategorySection'
import CompanySection from '../components/CompanySection'
import WhyChooseSection from '../components/WhyChooseSection'
import CareerResources from '../components/CareerResources'
import StatsSection from '../components/StatsSection'
import { careerResources } from '../utils/sampleData'

const format = (n) => n.toLocaleString('en-IN')

export default function Home() {
  const [data, setData] = useState({ latest: [], featured: [], freshers: [], remote: [], info: null })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getJobs = (params) => api.get('/jobs', { params: { limit: 3, ...params } }).then((r) => r.data.jobs)

    Promise.all([
      getJobs({ limit: 6 }),
      getJobs({ featured: 'true' }),
      getJobs({ experience: '0' }),
      getJobs({ workMode: 'Remote' }),
      api.get('/jobs/stats').then((r) => r.data),
    ])
      .then(([latest, featured, freshers, remote, info]) => setData({ latest, featured, freshers, remote, info }))
      .catch(() => {}) // if the backend is down, the sections simply stay hidden
      .finally(() => setLoading(false))
  }, [])

  const { latest, featured, freshers, remote, info } = data

  const siteStats = info
    ? [
        { value: format(info.stats.activeJobs), label: 'Active Jobs' },
        { value: format(info.stats.companies), label: 'Companies Hiring' },
        { value: format(info.stats.jobSeekers), label: 'Registered Job Seekers' },
        { value: format(info.stats.applications), label: 'Applications Submitted' },
      ]
    : []

  return (
    <>
      <Hero stats={siteStats.slice(0, 3)} />

      <JobSection
        title="Featured Jobs"
        subtitle="Hand-picked opportunities from top employers"
        jobs={featured}
        loading={loading}
        viewAllLink="/jobs?featured=true"
      />

      <CategorySection counts={info?.categoryCounts} />

      <JobSection
        title="Latest Jobs"
        subtitle="Freshly posted openings you shouldn't miss"
        jobs={latest}
        loading={loading}
        viewAllLink="/jobs"
      />

      <CompanySection companies={info?.topCompanies} />

      <JobSection
        title="Jobs for Freshers"
        subtitle="Start your career with entry-level opportunities"
        jobs={freshers}
        loading={loading}
        viewAllLink="/jobs?experience=0"
      />

      <JobSection
        title="Work From Home Jobs"
        subtitle="Remote roles you can do from anywhere"
        jobs={remote}
        loading={loading}
        viewAllLink="/jobs?workMode=Remote"
        bg="bg-white"
      />

      <WhyChooseSection />
      <CareerResources resources={careerResources} />
      {siteStats.length > 0 && <StatsSection stats={siteStats} />}
    </>
  )
}