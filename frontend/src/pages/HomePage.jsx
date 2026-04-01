import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { 
  Video, Camera, Palette, Smartphone, 
  PenTool, Music, CheckCircle2, ArrowRight, 
  Star, ShieldCheck, Zap, DollarSign 
} from 'lucide-react';
import './HomePage.css';

// --- Configuration Data ---
const FEATURES = [
  { icon: <Video />, title: 'Video Editing', desc: 'Cinematic storytelling for your digital content.', color: '#6366f1' },
  { icon: <Camera />, title: 'Photography', desc: 'Capturing moments that define your brand.', color: '#ec4899' },
  { icon: <Palette />, title: 'Graphic Design', desc: 'Visual identities that command attention.', color: '#06b6d4' },
  { icon: <Smartphone />, title: 'Content Creation', desc: 'Viral-ready content for social platforms.', color: '#10b981' },
  { icon: <PenTool />, title: 'Copywriting', desc: 'Persuasive prose that drives conversions.', color: '#f59e0b' },
  { icon: <Music />, title: 'Audio Production', desc: 'Studio-grade soundscapes and mixing.', color: '#8b5cf6' },
];

const STATS = [
  { number: '10K+', label: 'Verified Creators', sub: 'Global Talent' },
  { number: '50K+', label: 'Projects Delivered', sub: 'On-time execution' },
  { number: '98%', label: 'Satisfaction Rate', sub: 'Client happiness' },
  { number: '24/7', label: 'Priority Support', sub: 'Always here' },
];

// --- Animation Variants ---
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const HomePage = () => {
  const navigate = useNavigate();
  
  // Professional Scroll Progress Bar logic using Framer Motion
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <div className="homepage-container">
      {/* Dynamic Progress Bar */}
      <motion.div className="scroll-progress-bar" style={{ scaleX }} />

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-glow-1" />
        <div className="hero-glow-2" />
        
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="hero-content"
        >
          <motion.div variants={fadeInUp} className="hero-badge">
            <span className="badge-dot" />
            Trusted by 10,000+ Teams Worldwide
          </motion.div>

          <motion.h1 variants={fadeInUp} className="hero-title">
            Elevate Your Vision with <br />
            <span className="gradient-text">World-Class Talent</span>
          </motion.h1>

          <motion.p variants={fadeInUp} className="hero-subtitle">
            The premium marketplace for elite creative professionals. Connect with 
            vetted editors, designers, and creators to scale your brand faster.
          </motion.p>

          <motion.div variants={fadeInUp} className="hero-actions">
            <button onClick={() => navigate('/signup')} className="btn-primary">
              Start Your Project <ArrowRight size={20} />
            </button>
            <button onClick={() => navigate('/login')} className="btn-glass">
              View Portfolio
            </button>
          </motion.div>

          <motion.div variants={fadeInUp} className="hero-trust-footer">
            <div className="rating-stars">
              {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="#f59e0b" color="#f59e0b" />)}
            </div>
            <span>4.9/5 Average Rating from our global community</span>
          </motion.div>
        </motion.div>
      </section>

      {/* Problem/Solution Section */}
      <section className="solution-section">
        <div className="container">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="solution-grid"
          >
            <SolutionCard 
              icon={<ShieldCheck color="#6366f1" />} 
              title="Vetted Talent" 
              text="Rigorous 5-step verification ensures only the top 3% of creators join Creonix." 
            />
            <SolutionCard 
              icon={<DollarSign color="#10b981" />} 
              title="Fixed Pricing" 
              text="Transparent, project-based billing with no hidden fees or surprise hourly costs." 
            />
            <SolutionCard 
              icon={<Zap color="#f59e0b" />} 
              title="Instant Kickoff" 
              text="Match with the perfect creative professional and start your project in under 24 hours." 
            />
          </motion.div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="services-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Our Creative Ecosystem</h2>
            <p className="section-desc">Comprehensive solutions tailored for modern brands</p>
          </div>

          <motion.div 
            className="services-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            {FEATURES.map((feature, idx) => (
              <motion.div 
                key={idx} 
                variants={fadeInUp}
                whileHover={{ y: -10 }}
                className="service-card"
              >
                <div className="service-icon" style={{ background: `${feature.color}15`, color: feature.color }}>
                  {feature.icon}
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
                <div className="service-link">Learn More <ArrowRight size={14} /></div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container stats-wrapper">
          {STATS.map((stat, i) => (
            <div key={i} className="stat-card">
              <span className="stat-num">{stat.number}</span>
              <span className="stat-label">{stat.label}</span>
              <span className="stat-sub">{stat.sub}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Final */}
      <section className="final-cta">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          className="cta-box"
        >
          <h2>Ready to bring your ideas to life?</h2>
          <p>Join the future of creative collaboration today.</p>
          <div className="cta-btns">
            <button className="btn-primary-white">Get Started Free</button>
            <button className="btn-outline-white">Speak to an Expert</button>
          </div>
          <div className="cta-checks">
            <span><CheckCircle2 size={16} /> No credit card</span>
            <span><CheckCircle2 size={16} /> 14-day trial</span>
            <span><CheckCircle2 size={16} /> Cancel anytime</span>
          </div>
        </motion.div>
      </section>
    </div>
  );
};

// Helper Sub-component
const SolutionCard = ({ icon, title, text }) => (
  <motion.div variants={fadeInUp} className="sol-card">
    <div className="sol-icon">{icon}</div>
    <h3>{title}</h3>
    <p>{text}</p>
  </motion.div>
);

export default HomePage;