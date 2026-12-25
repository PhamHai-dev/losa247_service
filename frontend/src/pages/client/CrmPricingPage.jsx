import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight, BarChart3, BriefcaseBusiness, Building2, Check,
  CheckCircle2, Minus, Rocket, ShieldCheck, Sparkles, BrainCircuit, Layers3,
} from 'lucide-react'
import { useApiQuery } from '../../hooks/useApiQuery'
import { publicFaqsService } from '../../features/faqs/faqsService'
import { ClientFaqSection } from '../../components/client/ClientFaqSection'
import { PageSeo } from '../../components/seo/PageSeo'
import { useUIStore } from '../../stores/uiStore'
import { useI18n } from '../../hooks/useI18n'
import { getCrmPricingPageData } from '../../data/crmSolutionsData'
import '../../styles/client/crm-solutions.css'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.52 } },
}

const PLAN_ICONS = {
  starter: Rocket,
  growth: BriefcaseBusiness,
  enterprise: Building2,
}

function renderMatrixCell(val, en = false) {
  if (val === true) {
    return (
      <span className="crm-matrix-check" aria-label={en ? 'Included' : 'Có hỗ trợ'}>
        <CheckCircle2 size={18} />
      </span>
    )
  }
  if (val === false) {
    return (
      <span className="crm-matrix-none" aria-label={en ? 'Not included' : 'Không bao gồm'}>
        <Minus size={16} />
      </span>
    )
  }
  return <span className="crm-matrix-text">{val}</span>
}

export function CrmPricingPage() {
  const { locale, localizedPath } = useI18n()
  const en = locale === 'en'
  const data = useMemo(() => getCrmPricingPageData(en), [en])
  const openLeadModal = useUIStore((state) => state.openLeadModal)

  const faqQuery = useApiQuery(
    () => publicFaqsService.getList({ pageType: 'pricing', serviceDetail: 'crm' }, locale),
    [locale]
  )
  const faqs = faqQuery.data?.items?.length ? faqQuery.data.items : data.faq.fallback

  const scrollToPlans = () => {
    document.getElementById('crm-pricing-plans')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <main className="crm-page crm-pricing-page">
      <PageSeo
        title={data.seo.title}
        description={data.seo.description}
        isFallback={faqQuery.data?.isFallback}
      />

      {/* HERO — Synced with ServicesPage & CrmSolutionsPage */}
      <section className="client-hero crm-pricing-hero" aria-labelledby="crm-pricing-hero-title">
        <div className="crm-shell client-hero__grid">
          <motion.div className="client-hero__content" initial="hidden" animate="visible" variants={fadeUp}>
            <span className="client-hero__badge">
              <Sparkles size={14} /> {data.hero.badge}
            </span>
            <h1 id="crm-pricing-hero-title" className="client-hero__title">
              {data.hero.titlePrefix}
              <span>{data.hero.titleAccent}</span>
              {data.hero.titleSuffix}
            </h1>
            <p className="client-hero__lead">{data.hero.lead}</p>
            <div className="client-hero__proof">
              {data.hero.proofs.map((proof) => (
                <span key={proof}>
                  <CheckCircle2 size={17} /> {proof}
                </span>
              ))}
            </div>
            <div className="client-hero__actions">
              <button
                id="crm-pricing-hero-consult-btn"
                type="button"
                className="crm-btn crm-btn--primary"
                onClick={openLeadModal}
              >
                {data.hero.primaryCta} <ArrowRight size={17} />
              </button>
              <button
                id="crm-pricing-hero-plans-btn"
                type="button"
                className="crm-btn crm-btn--outline"
                onClick={scrollToPlans}
              >
                {data.hero.secondaryCta}
              </button>
            </div>
          </motion.div>

          <motion.div
            className="client-hero__visual pricing-hero-visual crm-pricing-hero__visual"
            initial={{ opacity: 0, x: 42 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.72 }}
            aria-hidden="true"
          >
            <div className="pricing-visual-orbit" />
            <div className="pricing-bot-core crm-pricing-core">
              <BarChart3 size={44} />
              <span>CRM</span>
            </div>
            <div className="pricing-float-card card-response">
              <Layers3 size={20} />
              <span>
                <strong>{data.hero.visualCards[0].value}</strong>
                {data.hero.visualCards[0].label}
              </span>
            </div>
            <div className="pricing-float-card card-channels">
              <BrainCircuit size={20} />
              <span>
                <strong>{data.hero.visualCards[1].value}</strong>
                {data.hero.visualCards[1].label}
              </span>
            </div>
            <div className="pricing-float-card card-secure">
              <ShieldCheck size={20} />
              <span>
                <strong>{data.hero.visualCards[2].value}</strong>
                {data.hero.visualCards[2].label}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 1: PRICING CARDS ON TOP (Matches Block 09 visual style) */}
      <section className="crm-section" id="crm-pricing-plans" aria-labelledby="crm-pricing-plans-title">
        <div className="crm-shell">
          <header className="crm-heading">
            <span className="crm-eyebrow">{data.pricing.eyebrow}</span>
            <h2 id="crm-pricing-plans-title">{data.pricing.title}</h2>
            <p>{data.pricing.subtitle}</p>
          </header>

          <div className="crm-plans-grid crm-plans-grid--top">
            {data.pricing.plans.map((plan, idx) => {
              const meta = data.plansMeta[idx] || data.plansMeta[0]
              const Icon = PLAN_ICONS[meta.iconKey] || Rocket
              return (
                <article
                  className={`crm-plan-card${plan.featured ? ' is-featured' : ''}`}
                  key={plan.name}
                >
                  <div className="crm-plan-card__top">
                    <div className="crm-plan-card__title-group">
                      <span className="crm-plan-card__icon">
                        <Icon size={20} />
                      </span>
                      <h3>{plan.name}</h3>
                    </div>
                    <span className="crm-plan-card__badge">{plan.badge}</span>
                  </div>
                  <div className="crm-plan-card__price">{plan.price}</div>
                  <div className="crm-plan-card__scale">{meta.teamSize}</div>
                  <p className="crm-plan-card__sub">{plan.subtitle}</p>
                  <div className="crm-plan-card__divider" />
                  <ul>
                    {plan.features.map((feat) => (
                      <li key={feat}>
                        <Check size={16} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    id={`crm-pricing-plan-btn-${plan.name.toLowerCase()}`}
                    type="button"
                    className={`crm-btn ${plan.featured ? 'crm-btn--primary' : 'crm-btn--outline'} crm-plan-card__btn`}
                    onClick={openLeadModal}
                  >
                    {plan.cta} <ArrowRight size={16} />
                  </button>
                </article>
              )
            })}
          </div>

          <div className="crm-pricing-foot">
            <p>{data.pricing.footnote}</p>
            <Link to={localizedPath('/giai-phap/crm')} className="crm-link-btn">
              {data.pricing.viewSolutionLabel} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 2: DETAILED FEATURE MATRIX ACROSS STARTER / GROWTH / ENTERPRISE */}
      <section className="crm-section crm-section--tint" id="crm-plan-matrix" aria-labelledby="crm-matrix-title">
        <div className="crm-shell">
          <header className="crm-heading">
            <span className="crm-eyebrow">{data.planMatrix.eyebrow}</span>
            <h2 id="crm-matrix-title">{data.planMatrix.title}</h2>
            <p>{data.planMatrix.subtitle}</p>
          </header>

          <div className="crm-compare-wrap crm-compare-wrap--flush">
            <table className="crm-compare-table crm-matrix-table">
              <thead>
                <tr>
                  {data.planMatrix.headers.map((header, idx) => (
                    <th
                      key={header}
                      className={idx === 2 ? 'is-losa is-center' : idx > 0 ? 'is-center' : ''}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.planMatrix.rows.map((row) => (
                  <tr key={row[0]}>
                    <td className="crm-compare-criteria">{row[0]}</td>
                    <td className="is-center">{renderMatrixCell(row[1], en)}</td>
                    <td className="is-losa is-center">{renderMatrixCell(row[2], en)}</td>
                    <td className="is-center">{renderMatrixCell(row[3], en)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 3: 3-WAY COMPARISON TABLE (BELOW PRICING CARDS) */}
      <section className="crm-section" id="crm-market-compare" aria-labelledby="crm-market-compare-title">
        <div className="crm-shell">
          <header className="crm-heading">
            <span className="crm-eyebrow">{data.marketCompare.eyebrow}</span>
            <h2 id="crm-market-compare-title">{data.marketCompare.title}</h2>
            <p>{data.marketCompare.subtitle}</p>
          </header>

          <div className="crm-compare-wrap crm-compare-wrap--flush">
            <table className="crm-compare-table">
              <thead>
                <tr>
                  {data.pricing.compareHeaders.map((header, idx) => (
                    <th key={header} className={idx === 3 ? 'is-losa' : ''}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.pricing.compareRows.map((row) => (
                  <tr key={row[0]}>
                    <td className="crm-compare-criteria">{row[0]}</td>
                    <td>{row[1]}</td>
                    <td>{row[2]}</td>
                    <td className="is-losa">
                      <CheckCircle2 size={15} /> <span>{row[3]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 4: CRM PRICING FAQ */}
      <ClientFaqSection
        faqs={faqs}
        eyebrowText={data.faq.eyebrow}
        title={data.faq.title}
        introText={data.faq.intro}
      />
    </main>
  )
}

export default CrmPricingPage
