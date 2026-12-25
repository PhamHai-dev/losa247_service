import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Modal } from 'antd'
import { motion, useInView, useMotionValue, useTransform, animate } from 'framer-motion'
import {
  AlertTriangle, ArrowRight, Bot, BrainCircuit, Check, CheckCircle2,
  Clock3, Expand, Layers3, Lock, Play, PlugZap,
  ShieldCheck, Sparkles, TrendingUp, Workflow, Zap,
} from 'lucide-react'
import { useApiQuery } from '../../hooks/useApiQuery'
import { publicFaqsService } from '../../features/faqs/faqsService'
import { ClientFaqSection } from '../../components/client/ClientFaqSection'
import { PageSeo } from '../../components/seo/PageSeo'
import { useUIStore } from '../../stores/uiStore'
import { useI18n } from '../../hooks/useI18n'
import { CRM_IMAGES, CRM_VIDEOS, getCrmPageData } from '../../data/crmSolutionsData'
import '../../styles/client/crm-solutions.css'

const heroFadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.52 } },
}
const heroStagger = { visible: { transition: { staggerChildren: 0.1 } } }

function AnimatedMetricValue({ value, prefix = '', suffix = '' }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-40px' })
  const motionValue = useMotionValue(0)
  const rounded = useTransform(motionValue, (latest) => Math.round(latest))

  useEffect(() => {
    if (isInView) {
      animate(motionValue, value, { duration: 0.9, ease: 'easeOut' })
    }
  }, [isInView, value, motionValue])

  return (
    <span ref={ref}>
      {prefix}
      <motion.span>{rounded}</motion.span>
      {suffix}
    </span>
  )
}

function BrowserFrame({ title, badge, children, onExpand, expandLabel = 'Phóng to xem chi tiết' }) {
  return (
    <div className="crm-browser">
      <div className="crm-browser__bar">
        <div className="crm-browser__dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="crm-browser__url">{title}</div>
        <div className="crm-browser__tools">
          {badge && <span className="crm-browser__badge">{badge}</span>}
          {onExpand && (
            <button
              type="button"
              className="crm-browser__expand"
              onClick={onExpand}
              aria-label={expandLabel}
            >
              <Expand size={14} />
            </button>
          )}
        </div>
      </div>
      <div className="crm-browser__body">{children}</div>
    </div>
  )
}

function SectionHeading({ eyebrow, title, subtitle, light = false }) {
  return (
    <header className={`crm-heading${light ? ' crm-heading--light' : ''}`}>
      <span className="crm-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </header>
  )
}

export function CrmSolutionsPage() {
  const { locale, localizedPath } = useI18n()
  const en = locale === 'en'
  const data = useMemo(() => getCrmPageData(en), [en])
  const openLeadModal = useUIStore((state) => state.openLeadModal)

  // Block 02: Pain points interactive proof switcher
  const [activePainId, setActivePainId] = useState('leakage')
  const [painShowVideo, setPainShowVideo] = useState(false)

  // Block 03: 6-step customer journey
  const [journeyMode, setJourneyMode] = useState('steps')
  const [activeStepIdx, setActiveStepIdx] = useState(0)

  // Block 05: Core capabilities by role
  const [roleFilter, setRoleFilter] = useState('all')
  const [activeCapId, setActiveCapId] = useState('lead360')

  // Block 06: AI Center media tab
  const [activeAiViewId, setActiveAiViewId] = useState('video')

  // Block 07: Industry templates
  const [activeIndustryId, setActiveIndustryId] = useState('education')

  // Block 10: Rollout & Security
  const [activeRolloutIdx, setActiveRolloutIdx] = useState(0)
  const [securityShowVideo, setSecurityShowVideo] = useState(false)

  // Lightbox Modal for full-screen video or crisp Retina image zoom
  const [lightbox, setLightbox] = useState(null)

  // Dynamic CRM FAQs from backend Prisma (FaqPage.solutions + ServiceDetail.crm)
  const faqQuery = useApiQuery(
    () => publicFaqsService.getList({ pageType: 'solutions', serviceDetail: 'crm' }, locale),
    [locale]
  )
  const faqs = faqQuery.data?.items?.length ? faqQuery.data.items : data.faq.fallback

  const activePain = data.pains.items.find((item) => item.id === activePainId) || data.pains.items[0]
  const activeJourneyStep = data.journey.steps[activeStepIdx] || data.journey.steps[0]

  const filteredCaps = useMemo(() => {
    if (roleFilter === 'all') return data.capabilities.items
    return data.capabilities.items.filter((item) => item.role === roleFilter)
  }, [data.capabilities.items, roleFilter])

  const activeCap = filteredCaps.find((item) => item.id === activeCapId) || filteredCaps[0]
  const activeAiView = data.aiCenter.views.find((item) => item.id === activeAiViewId) || data.aiCenter.views[0]
  const activeIndustry = data.industries.tabs.find((item) => item.id === activeIndustryId) || data.industries.tabs[0]
  const activeRollout = data.rollout.steps[activeRolloutIdx] || data.rollout.steps[0]

  const handleRoleChange = (nextRole) => {
    setRoleFilter(nextRole)
    const nextList = nextRole === 'all'
      ? data.capabilities.items
      : data.capabilities.items.filter((item) => item.role === nextRole)
    if (nextList.length && !nextList.some((item) => item.id === activeCapId)) {
      setActiveCapId(nextList[0].id)
    }
  }

  const openVideoLightbox = (title, src, poster) => {
    setLightbox({ type: 'video', title, src, poster })
  }

  const openImageLightbox = (title, src) => {
    setLightbox({ type: 'image', title, src })
  }
  const expandLabel = en ? 'Expand fullscreen view' : 'Phóng to xem chi tiết'

  return (
    <main className="crm-page">
      <PageSeo
        title={data.seo.title}
        description={data.seo.description}
        isFallback={faqQuery.data?.isFallback}
      />

      {/* BLOCK 01: HERO + REAL PRODUCT TOUR VIDEO */}
      <section className="client-hero crm-hero" id="crm-hero" aria-labelledby="crm-hero-title">
        <div className="crm-shell client-hero__grid crm-hero__grid">
          <motion.div className="client-hero__content" initial="hidden" animate="visible" variants={heroStagger}>
            <motion.span className="client-hero__badge" variants={heroFadeUp}>
              <Sparkles size={14} /> {data.hero.badge}
            </motion.span>
            <motion.h1 id="crm-hero-title" className="client-hero__title" variants={heroFadeUp}>
              {data.hero.titlePrefix}
              <span>{data.hero.titleAccent}</span>
            </motion.h1>
            <motion.p className="client-hero__lead" variants={heroFadeUp}>
              {data.hero.lead}
            </motion.p>
            <motion.div className="client-hero__proof" variants={heroFadeUp}>
              {data.hero.proofs.map((item) => (
                <span key={item}>
                  <CheckCircle2 size={17} /> {item}
                </span>
              ))}
            </motion.div>
            <motion.div className="client-hero__actions" variants={heroFadeUp}>
              <button
                id="crm-hero-demo-btn"
                type="button"
                className="crm-btn crm-btn--primary"
                onClick={openLeadModal}
              >
                {data.hero.primaryCta} <ArrowRight size={17} />
              </button>
              <button
                id="crm-hero-journey-btn"
                type="button"
                className="crm-btn crm-btn--outline"
                onClick={() => document.getElementById('crm-journey')?.scrollIntoView({ behavior: 'smooth' })}
              >
                {data.hero.secondaryCta}
              </button>
            </motion.div>
          </motion.div>

          <motion.div
            className="crm-hero__media"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
          >
            <BrowserFrame
              title={data.hero.browserTitle}
              badge={data.hero.livePill}
              expandLabel={expandLabel}
              onExpand={() => openVideoLightbox(data.hero.watchLiveLabel, CRM_VIDEOS.liveWalkthrough, CRM_IMAGES.dashboard)}
            >
              <video
                className="crm-media-video"
                src={CRM_VIDEOS.heroTour}
                poster={CRM_IMAGES.dashboard}
                autoPlay
                muted
                loop
                playsInline
              />
            </BrowserFrame>
            <button
              id="crm-hero-live-walkthrough-btn"
              type="button"
              className="crm-hero__live-trigger"
              onClick={() => openVideoLightbox(data.hero.watchLiveLabel, CRM_VIDEOS.liveWalkthrough, CRM_IMAGES.dashboard)}
            >
              <span className="crm-play-dot"><Play size={14} fill="currentColor" /></span>
              <span>{data.hero.watchLiveLabel}</span>
            </button>
          </motion.div>
        </div>
      </section>

      {/* BLOCK 02: TRUST BAR + 3 PAIN POINTS (ZERO-LEAKAGE PROOF) */}
      <section className="crm-trust-strip" aria-label={en ? 'LosaCRM highlights' : 'Thông số nổi bật LosaCRM'}>
        <div className="crm-shell crm-trust-strip__grid">
          {data.trustBar.map((item) => (
            <div className="crm-trust-strip__item" key={item.label}>
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="crm-section crm-section--tint" id="crm-pain-points" aria-labelledby="crm-pain-title">
        <div className="crm-shell">
          <SectionHeading
            eyebrow={data.pains.eyebrow}
            title={data.pains.title}
            subtitle={data.pains.subtitle}
          />
          <div className="crm-pain-layout">
            <div className="crm-pain-list" role="tablist" aria-label={data.pains.title}>
              {data.pains.items.map((item) => {
                const isActive = item.id === activePain.id
                return (
                  <button
                    key={item.id}
                    id={`crm-pain-tab-${item.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`crm-pain-card${isActive ? ' is-active' : ''}`}
                    onClick={() => {
                      setActivePainId(item.id)
                      setPainShowVideo(false)
                    }}
                  >
                    <div className="crm-pain-card__head">
                      <span className="crm-pain-card__tag">
                        <AlertTriangle size={14} /> {item.tag}
                      </span>
                    </div>
                    <h3>{item.title}</h3>
                    <p className="crm-pain-card__problem">{item.problem}</p>
                    <div className="crm-pain-card__solution">
                      <CheckCircle2 size={16} />
                      <span>{item.solution}</span>
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="crm-pain-visual">
              <div className="crm-media-toolbar">
                <span className="crm-metric-pill">{activePain.metric}</span>
                <div className="crm-seg-control">
                  <button
                    type="button"
                    className={!painShowVideo ? 'is-active' : ''}
                    onClick={() => setPainShowVideo(false)}
                  >
                    {data.pains.imageToggle}
                  </button>
                  <button
                    type="button"
                    className={painShowVideo ? 'is-active' : ''}
                    onClick={() => setPainShowVideo(true)}
                  >
                    <Play size={13} /> {data.pains.videoToggle}
                  </button>
                </div>
              </div>
              <BrowserFrame
                title={`LosaCRM · ${activePain.tag}`}
                expandLabel={expandLabel}
                onExpand={() => (
                  painShowVideo
                    ? openVideoLightbox(activePain.title, activePain.video || CRM_VIDEOS.zeroLeakage, activePain.image)
                    : openImageLightbox(activePain.title, activePain.image)
                )}
              >
                {painShowVideo ? (
                  <video
                    key={`pain-video-${activePain.id}`}
                    className="crm-media-video"
                    src={activePain.video || CRM_VIDEOS.zeroLeakage}
                    poster={activePain.image}
                    autoPlay
                    muted
                    loop
                    playsInline
                  />
                ) : (
                  <img
                    key={activePain.id}
                    src={activePain.image}
                    alt={activePain.alt}
                    className="crm-media-image"
                    loading="lazy"
                  />
                )}
              </BrowserFrame>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 03: 6-STEP UNIFIED CUSTOMER JOURNEY */}
      <section className="crm-section" id="crm-journey" aria-labelledby="crm-journey-title">
        <div className="crm-shell">
          <SectionHeading
            eyebrow={data.journey.eyebrow}
            title={data.journey.title}
            subtitle={data.journey.subtitle}
          />

          <div className="crm-center-switch">
            <div className="crm-seg-control crm-seg-control--lg">
              <button
                type="button"
                className={journeyMode === 'steps' ? 'is-active' : ''}
                onClick={() => setJourneyMode('steps')}
              >
                <Workflow size={15} /> {data.journey.modeSteps}
              </button>
              <button
                type="button"
                className={journeyMode === 'video' ? 'is-active' : ''}
                onClick={() => setJourneyMode('video')}
              >
                <Play size={15} /> {data.journey.modeVideo}
              </button>
            </div>
          </div>

          {journeyMode === 'video' ? (
            <div className="crm-journey-video-wrap">
              <BrowserFrame
                title="LosaCRM · 6-Step Lead-to-Deal Flow"
                badge="HD 20fps"
                expandLabel={expandLabel}
                onExpand={() => openVideoLightbox(data.journey.modeVideo, CRM_VIDEOS.leadToDeal, CRM_IMAGES.leadsList)}
              >
                <video
                  className="crm-media-video"
                  src={CRM_VIDEOS.leadToDeal}
                  poster={CRM_IMAGES.leadsList}
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              </BrowserFrame>
            </div>
          ) : (
            <>
              <div className="crm-stepper" role="tablist" aria-label={data.journey.title}>
                {data.journey.steps.map((step, index) => (
                  <button
                    key={step.step}
                    id={`crm-journey-step-${step.step}`}
                    type="button"
                    role="tab"
                    aria-selected={index === activeStepIdx}
                    className={`crm-stepper__btn${index === activeStepIdx ? ' is-active' : ''}${index < activeStepIdx ? ' is-done' : ''}`}
                    onClick={() => setActiveStepIdx(index)}
                  >
                    <span className="crm-stepper__num">{step.step}</span>
                    <div>
                      <strong>{step.title}</strong>
                      <small>{step.short}</small>
                    </div>
                  </button>
                ))}
              </div>

              <div className="crm-journey-stage">
                <div className="crm-journey-stage__copy">
                  <span className="crm-step-kicker">
                    {en ? 'STEP' : 'BƯỚC'} {activeJourneyStep.step} / 06
                  </span>
                  <h3>{activeJourneyStep.title}</h3>
                  <div className="crm-journey-facts">
                    <div className="crm-journey-fact">
                      <small>{data.journey.inputLabel}</small>
                      <p>{activeJourneyStep.input}</p>
                    </div>
                    <div className="crm-journey-fact crm-journey-fact--accent">
                      <small>{data.journey.systemLabel}</small>
                      <p>{activeJourneyStep.system}</p>
                    </div>
                    <div className="crm-journey-fact crm-journey-fact--success">
                      <small>{data.journey.outputLabel}</small>
                      <p>{activeJourneyStep.output}</p>
                    </div>
                  </div>
                  <div className="crm-journey-stage__nav">
                    <button
                      type="button"
                      className="crm-link-btn"
                      onClick={() => setActiveStepIdx((prev) => (prev + 1) % data.journey.steps.length)}
                    >
                      {en ? 'Next step' : 'Xem bước tiếp theo'} <ArrowRight size={16} />
                    </button>
                  </div>
                </div>

                <div className="crm-journey-stage__media">
                  <BrowserFrame
                    title={`LosaCRM · ${activeJourneyStep.step} ${activeJourneyStep.title}`}
                    expandLabel={expandLabel}
                    onExpand={() => openImageLightbox(activeJourneyStep.title, activeJourneyStep.image)}
                  >
                    <img
                      key={activeJourneyStep.step}
                      src={activeJourneyStep.image}
                      alt={activeJourneyStep.alt}
                      className="crm-media-image"
                      loading="lazy"
                    />
                  </BrowserFrame>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* BLOCK 04: IMPACT METRICS + REVENUE INTELLIGENCE SHOWCASE */}
      <section className="crm-section crm-impact-band" id="crm-impact" aria-labelledby="crm-impact-title">
        <div className="crm-shell">
          <SectionHeading
            eyebrow={data.impact.eyebrow}
            title={data.impact.title}
            subtitle={data.impact.subtitle}
          />
          <div className="crm-impact-grid">
            {data.impact.metrics.map((metric) => (
              <article className="crm-impact-card" key={metric.label}>
                <strong className="crm-impact-card__value">
                  <AnimatedMetricValue
                    value={metric.value}
                    prefix={metric.prefix || ''}
                    suffix={metric.suffix || ''}
                  />
                </strong>
                <h3>{metric.label}</h3>
                <p>{metric.desc}</p>
              </article>
            ))}
          </div>

          <div className="crm-impact-showcase">
            <div className="crm-impact-showcase__head">
              <span><TrendingUp size={16} /> {data.impact.videoTitle}</span>
              <button
                type="button"
                className="crm-link-btn"
                onClick={() => openVideoLightbox(data.impact.videoTitle, CRM_VIDEOS.revenueReports, CRM_IMAGES.revenue)}
              >
                {en ? 'Open fullscreen' : 'Phóng to video'} <Expand size={15} />
              </button>
            </div>
            <BrowserFrame
              title="LosaCRM · Revenue Intelligence & Funnel Analytics"
              badge="Verified Cash"
              expandLabel={expandLabel}
              onExpand={() => openVideoLightbox(data.impact.videoTitle, CRM_VIDEOS.revenueReports, CRM_IMAGES.revenue)}
            >
              <video
                className="crm-media-video"
                src={CRM_VIDEOS.revenueReports}
                poster={CRM_IMAGES.revenue}
                autoPlay
                muted
                loop
                playsInline
              />
            </BrowserFrame>
          </div>
        </div>
      </section>

      {/* BLOCK 05: CORE CAPABILITIES BY ROLE (SALES vs MANAGER/CEO) */}
      <section className="crm-section" id="crm-capabilities" aria-labelledby="crm-cap-title">
        <div className="crm-shell">
          <SectionHeading
            eyebrow={data.capabilities.eyebrow}
            title={data.capabilities.title}
            subtitle={data.capabilities.subtitle}
          />

          <div className="crm-center-switch">
            <div className="crm-seg-control crm-seg-control--lg" role="tablist" aria-label={data.capabilities.title}>
              {data.capabilities.roles.map((role) => (
                <button
                  key={role.id}
                  id={`crm-role-filter-${role.id}`}
                  type="button"
                  role="tab"
                  aria-selected={roleFilter === role.id}
                  className={roleFilter === role.id ? 'is-active' : ''}
                  onClick={() => handleRoleChange(role.id)}
                >
                  {role.label}
                </button>
              ))}
            </div>
          </div>

          <div className="crm-cap-layout">
            <div className="crm-cap-nav">
              {filteredCaps.map((item) => {
                const isActive = item.id === activeCap.id
                return (
                  <button
                    key={item.id}
                    id={`crm-cap-item-${item.id}`}
                    type="button"
                    className={`crm-cap-tab${isActive ? ' is-active' : ''}`}
                    onClick={() => setActiveCapId(item.id)}
                  >
                    <span className="crm-cap-tab__kicker">{item.kicker}</span>
                    <strong>{item.title}</strong>
                  </button>
                )
              })}
            </div>

            <div className="crm-cap-detail">
              <div className="crm-cap-detail__header">
                <div>
                  <span className="crm-eyebrow">{activeCap.kicker}</span>
                  <h3>{activeCap.title}</h3>
                  <p>{activeCap.desc}</p>
                </div>
                <button
                  type="button"
                  className="crm-btn crm-btn--outline crm-cap-detail__cta"
                  onClick={openLeadModal}
                >
                  {data.capabilities.ctaLabel} <ArrowRight size={15} />
                </button>
              </div>

              <ul className="crm-check-grid">
                {activeCap.bullets.map((bullet) => (
                  <li key={bullet}>
                    <CheckCircle2 size={16} />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              <BrowserFrame
                title={`LosaCRM · ${activeCap.kicker}`}
                expandLabel={expandLabel}
                onExpand={() => openImageLightbox(activeCap.title, activeCap.image)}
              >
                <img
                  key={activeCap.id}
                  src={activeCap.image}
                  alt={activeCap.title}
                  className="crm-media-image"
                  loading="lazy"
                />
              </BrowserFrame>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 06: EXCLUSIVE DIFFERENTIATOR — 8 AI AGENTS & 6-LAYER COPILOT */}
      <section className="crm-section crm-ai-band" id="crm-ai-center" aria-labelledby="crm-ai-title">
        <div className="crm-shell">
          <SectionHeading
            eyebrow={data.aiCenter.eyebrow}
            title={data.aiCenter.title}
            subtitle={data.aiCenter.subtitle}
            light
          />

          <div className="crm-ai-spotlight">
            <div className="crm-ai-spotlight__toolbar">
              <span className="crm-ai-safety-badge">
                <ShieldCheck size={15} /> {data.aiCenter.safetyBadge}
              </span>
              <div className="crm-ai-tabs" role="tablist" aria-label={data.aiCenter.title}>
                {data.aiCenter.views.map((view) => (
                  <button
                    key={view.id}
                    type="button"
                    role="tab"
                    aria-selected={activeAiView.id === view.id}
                    className={activeAiView.id === view.id ? 'is-active' : ''}
                    onClick={() => setActiveAiViewId(view.id)}
                  >
                    {view.type === 'video' && <Play size={13} />}
                    {view.label}
                  </button>
                ))}
              </div>
            </div>

            <BrowserFrame
              title={`LosaCRM AI Center · ${activeAiView.label}`}
              badge="6-Layer Memory"
              expandLabel={expandLabel}
              onExpand={() => (
                activeAiView.type === 'video'
                  ? openVideoLightbox(activeAiView.label, activeAiView.src, activeAiView.poster)
                  : openImageLightbox(activeAiView.label, activeAiView.src)
              )}
            >
              {activeAiView.type === 'video' ? (
                <video
                  key="ai-center-video"
                  className="crm-media-video"
                  src={activeAiView.src}
                  poster={activeAiView.poster}
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              ) : (
                <img
                  key={activeAiView.id}
                  src={activeAiView.src}
                  alt={activeAiView.alt}
                  className="crm-media-image"
                  loading="lazy"
                />
              )}
            </BrowserFrame>
          </div>

          <div className="crm-agents-grid">
            {data.aiCenter.agents.map((agent) => (
              <article className="crm-agent-card" key={agent.name}>
                <div className="crm-agent-card__top">
                  <span className="crm-agent-card__icon"><BrainCircuit size={18} /></span>
                  <span className="crm-agent-card__pill">{agent.role}</span>
                </div>
                <h3>{agent.name}</h3>
                <p>{agent.desc}</p>
              </article>
            ))}
          </div>

          <div className="crm-ai-crosssell">
            <div className="crm-ai-crosssell__text">
              <Bot size={22} />
              <div>
                <strong>{data.aiCenter.crossSellLabel}</strong>
                <p>{data.aiCenter.crossSellDesc}</p>
              </div>
            </div>
            <Link
              id="crm-crosssell-chatbot-link"
              to={localizedPath('/giai-phap/chatbot')}
              className="crm-btn crm-btn--light"
            >
              {en ? 'Explore AI Chatbot' : 'Xem Giải pháp Chatbot AI'} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* BLOCK 07: 4 BUILT-IN INDUSTRY TEMPLATES & STAGE GATES */}
      <section className="crm-section" id="crm-industries" aria-labelledby="crm-ind-title">
        <div className="crm-shell">
          <SectionHeading
            eyebrow={data.industries.eyebrow}
            title={data.industries.title}
            subtitle={data.industries.subtitle}
          />

          <div className="crm-industry-tabs" role="tablist" aria-label={data.industries.title}>
            {data.industries.tabs.map((tab) => (
              <button
                key={tab.id}
                id={`crm-industry-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={activeIndustry.id === tab.id}
                className={activeIndustry.id === tab.id ? 'is-active' : ''}
                onClick={() => setActiveIndustryId(tab.id)}
              >
                {tab.name}
              </button>
            ))}
          </div>

          <div className="crm-industry-panel">
            <div className="crm-industry-panel__info">
              <span className="crm-pill-soft">{activeIndustry.badge}</span>
              <h3>{activeIndustry.headline}</h3>
              <p>{activeIndustry.desc}</p>

              <div className="crm-stage-chips">
                {activeIndustry.stages.map((stage, idx) => (
                  <span className="crm-stage-chip" key={stage}>
                    <b>{idx + 1}</b> {stage}
                  </span>
                ))}
              </div>

              <div className="crm-gates-box">
                <h4><Zap size={16} /> {data.industries.stageGatesTitle}</h4>
                <ul>
                  {activeIndustry.gates.map((gate) => (
                    <li key={gate}><Check size={15} /> {gate}</li>
                  ))}
                </ul>
              </div>

              <div className="crm-honest-note">
                <strong>{data.industries.honestNoteLabel}</strong> {activeIndustry.fitNote}
              </div>
            </div>

            <div className="crm-industry-panel__media">
              <BrowserFrame
                title={`LosaCRM Settings · ${activeIndustry.name}`}
                expandLabel={expandLabel}
                onExpand={() => openImageLightbox(activeIndustry.name, activeIndustry.image)}
              >
                <img
                  key={activeIndustry.id}
                  src={activeIndustry.image}
                  alt={activeIndustry.headline}
                  className="crm-media-image"
                  loading="lazy"
                />
              </BrowserFrame>
            </div>
          </div>

          {/* Mid-page Conversion Banner */}
          <div className="crm-mid-cta">
            <div>
              <h3>{data.industries.midCtaTitle}</h3>
              <p>{data.industries.midCtaDesc}</p>
            </div>
            <button
              id="crm-mid-demo-btn"
              type="button"
              className="crm-btn crm-btn--primary"
              onClick={openLeadModal}
            >
              {data.industries.midCtaBtn} <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </section>

      {/* BLOCK 08: 9-PLATFORM INTEGRATIONS & OPEN API / REMOTE MCP */}
      <section className="crm-section crm-section--tint" id="crm-integrations" aria-labelledby="crm-int-title">
        <div className="crm-shell">
          <SectionHeading
            eyebrow={data.integrations.eyebrow}
            title={data.integrations.title}
            subtitle={data.integrations.subtitle}
          />

          <div className="crm-int-grid">
            {data.integrations.groups.map((group) => (
              <article className="crm-int-card" key={group.title}>
                <div className="crm-int-card__head">
                  <h3><PlugZap size={18} /> {group.title}</h3>
                  <span>{group.tag}</span>
                </div>
                <ul>
                  {group.items.map((item) => (
                    <li key={item.name}>
                      <strong>{item.name}</strong>
                      <small>{item.note}</small>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="crm-int-preview">
            <BrowserFrame
              title="LosaCRM · Integrations Marketplace (9 Platforms + API / Remote MCP)"
              badge="Official Remote MCP"
              expandLabel={expandLabel}
              onExpand={() => openImageLightbox('LosaCRM Integrations Hub', CRM_IMAGES.integrations)}
            >
              <img
                src={CRM_IMAGES.integrations}
                alt={en ? 'LosaCRM integrations hub for Meta, TikTok, Google, Pancake, Zalo OA and HubSpot' : 'Danh mục kết nối 9 nền tảng trên LosaCRM'}
                className="crm-media-image"
                loading="lazy"
              />
            </BrowserFrame>
          </div>
        </div>
      </section>

      {/* BLOCK 09: 3-WAY COMPARISON TABLE & TRANSPARENT PRICING PREVIEW */}
      <section className="crm-section" id="crm-pricing" aria-labelledby="crm-pricing-title">
        <div className="crm-shell">
          <SectionHeading
            eyebrow={data.pricing.eyebrow}
            title={data.pricing.title}
            subtitle={data.pricing.subtitle}
          />

          <div className="crm-compare-wrap">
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

          <div className="crm-plans-grid">
            {data.pricing.plans.map((plan) => (
              <article
                className={`crm-plan-card${plan.featured ? ' is-featured' : ''}`}
                key={plan.name}
              >
                <div className="crm-plan-card__top">
                  <h3>{plan.name}</h3>
                  <span className="crm-plan-card__badge">{plan.badge}</span>
                </div>
                <div className="crm-plan-card__price">{plan.price}</div>
                <p className="crm-plan-card__sub">{plan.subtitle}</p>
                <ul>
                  {plan.features.map((feat) => (
                    <li key={feat}><Check size={16} /> <span>{feat}</span></li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={`crm-btn ${plan.featured ? 'crm-btn--primary' : 'crm-btn--outline'} crm-plan-card__btn`}
                  onClick={openLeadModal}
                >
                  {plan.cta} <ArrowRight size={16} />
                </button>
              </article>
            ))}
          </div>

          <div className="crm-pricing-foot">
            <p>{data.pricing.footnote}</p>
            <Link to={localizedPath('/bang-gia/crm')} className="crm-link-btn">
              {data.pricing.viewAllPricing} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* BLOCK 10: 5-STEP IMPLEMENTATION ROLLOUT & 28-PERMISSION RBAC SECURITY */}
      <section className="crm-section crm-section--tint" id="crm-rollout-security" aria-labelledby="crm-rollout-title">
        <div className="crm-shell">
          <SectionHeading
            eyebrow={data.rollout.eyebrow}
            title={data.rollout.title}
            subtitle={data.rollout.subtitle}
          />

          <div className="crm-rollout-bar" role="tablist" aria-label={data.rollout.title}>
            {data.rollout.steps.map((step, idx) => (
              <button
                key={step.step}
                type="button"
                role="tab"
                aria-selected={idx === activeRolloutIdx}
                className={`crm-rollout-node${idx === activeRolloutIdx ? ' is-active' : ''}${idx < activeRolloutIdx ? ' is-done' : ''}`}
                onClick={() => setActiveRolloutIdx(idx)}
              >
                <span className="crm-rollout-node__num">{step.step}</span>
                <strong>{step.title}</strong>
                <small><Clock3 size={12} /> {step.duration}</small>
              </button>
            ))}
          </div>

          <div className="crm-rollout-active-card">
            <span className="crm-step-kicker">
              {en ? 'PHASE' : 'GIAI ĐOẠN'} {activeRollout.step} · {activeRollout.duration}
            </span>
            <h3>{activeRollout.title}</h3>
            <p>{activeRollout.desc}</p>
          </div>

          <div className="crm-security-grid">
            <div className="crm-security-cards">
              <h3 className="crm-security-title"><Lock size={20} /> {data.rollout.securityTitle}</h3>
              <div className="crm-security-list">
                {data.rollout.securityCards.map((card) => (
                  <article className="crm-security-card" key={card.title}>
                    <ShieldCheck size={18} />
                    <div>
                      <h4>{card.title}</h4>
                      <p>{card.desc}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="crm-security-visual">
              <div className="crm-media-toolbar crm-media-toolbar--end">
                <div className="crm-seg-control">
                  <button
                    type="button"
                    className={!securityShowVideo ? 'is-active' : ''}
                    onClick={() => setSecurityShowVideo(false)}
                  >
                    {data.rollout.imageBtn}
                  </button>
                  <button
                    type="button"
                    className={securityShowVideo ? 'is-active' : ''}
                    onClick={() => setSecurityShowVideo(true)}
                  >
                    <Play size={13} /> {data.rollout.videoBtn}
                  </button>
                </div>
              </div>
              <BrowserFrame
                title="LosaCRM Settings · 28-Permission RBAC & Governance"
                badge="RBAC 28"
                expandLabel={expandLabel}
                onExpand={() => (
                  securityShowVideo
                    ? openVideoLightbox(data.rollout.videoBtn, CRM_VIDEOS.integrationsGov, CRM_IMAGES.rbac)
                    : openImageLightbox(data.rollout.securityTitle, CRM_IMAGES.rbac)
                )}
              >
                {securityShowVideo ? (
                  <video
                    key="security-video"
                    className="crm-media-video"
                    src={CRM_VIDEOS.integrationsGov}
                    poster={CRM_IMAGES.rbac}
                    autoPlay
                    muted
                    loop
                    playsInline
                  />
                ) : (
                  <img
                    src={CRM_IMAGES.rbac}
                    alt={en ? 'LosaCRM 28-permission RBAC matrix' : 'Ma trận phân quyền 28 quyền RBAC trên LosaCRM'}
                    className="crm-media-image"
                    loading="lazy"
                  />
                )}
              </BrowserFrame>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 11: DEPLOYMENT SCENARIOS + DYNAMIC CRM FAQ */}
      <section className="crm-section" id="crm-cases" aria-labelledby="crm-cases-title">
        <div className="crm-shell">
          <SectionHeading
            eyebrow={data.cases.eyebrow}
            title={data.cases.title}
            subtitle={data.cases.subtitle}
          />

          <div className="crm-cases-grid">
            {data.cases.items.map((item) => (
              <article className="crm-case-card" key={item.headline}>
                <span className="crm-pill-soft"><Layers3 size={13} /> {item.industry}</span>
                <h3>{item.headline}</h3>
                <div className="crm-case-row">
                  <small>{en ? 'Before' : 'Trước khi dùng'}</small>
                  <p>{item.before}</p>
                </div>
                <div className="crm-case-row">
                  <small>{en ? 'With LosaCRM' : 'Cách triển khai'}</small>
                  <p>{item.after}</p>
                </div>
                <div className="crm-case-result">
                  <CheckCircle2 size={16} />
                  <span>{item.result}</span>
                </div>
              </article>
            ))}
          </div>

          <div className="crm-cases-cta">
            <button
              type="button"
              className="crm-btn crm-btn--outline"
              onClick={() => openVideoLightbox(data.cases.liveDemoCta, CRM_VIDEOS.liveWalkthrough, CRM_IMAGES.dashboard)}
            >
              <Play size={16} /> {data.cases.liveDemoCta}
            </button>
          </div>
        </div>
      </section>

      <ClientFaqSection
        faqs={faqs}
        eyebrowText={data.faq.eyebrow}
        title={data.faq.title}
        introText={data.faq.intro}
      />

      {/* Fullscreen Lightbox Modal for Videos & Retina Screenshots */}
      <Modal
        open={Boolean(lightbox)}
        onCancel={() => setLightbox(null)}
        footer={null}
        width="min(1120px, 94vw)"
        centered
        destroyOnClose
        title={lightbox?.title}
        className="crm-lightbox-modal"
      >
        {lightbox?.type === 'video' && (
          <video
            className="crm-lightbox-media"
            src={lightbox.src}
            poster={lightbox.poster}
            controls
            autoPlay
            playsInline
          />
        )}
        {lightbox?.type === 'image' && (
          <img
            className="crm-lightbox-media"
            src={lightbox.src}
            alt={lightbox.title}
          />
        )}
      </Modal>
    </main>
  )
}

export default CrmSolutionsPage
