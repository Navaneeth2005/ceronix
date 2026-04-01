import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Button,
  Card,
  Input,
  Select,
  Badge,
  Alert,
  Modal,
  Avatar,
  TagInput,
  Skeleton,
  Spinner,
  Stepper,
} from '../components/ModernComponents';
import { Heart, Star, Zap, CheckCircle } from 'lucide-react';

/**
 * Modern Components Showcase Page
 * Demonstrates all available modern UI components with best practices
 * Copy patterns from here into your pages
 */

const ModernShowcase = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tags, setTags] = useState(['React', 'Design']);
  const [selectedStep, setSelectedStep] = useState(0);
  const [formData, setFormData] = useState({
    email: '',
    category: 'design',
    name: '',
  });

  return (
    <div className="showcase-container">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="showcase-hero"
      >
        <h1 className="showcase-title">Modern UI Components</h1>
        <p className="showcase-subtitle">
          Production-ready components built with accessibility and performance in mind
        </p>
      </motion.div>

      {/* Section: Buttons */}
      <Section title="Buttons">
        <div className="component-grid">
          <Card>
            <h3>Primary Button</h3>
            <Button variant="primary">
              <Zap size={18} />
              Create Project
            </Button>
          </Card>

          <Card>
            <h3>Secondary Button</h3>
            <Button variant="secondary">Cancel</Button>
          </Card>

          <Card>
            <h3>Ghost Button</h3>
            <Button variant="ghost">Learn More</Button>
          </Card>

          <Card>
            <h3>Danger Button</h3>
            <Button variant="danger">Delete</Button>
          </Card>

          <Card>
            <h3>Sizes</h3>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
            </div>
          </Card>

          <Card>
            <h3>Loading State</h3>
            <Button loading>Processing...</Button>
          </Card>

          <Card>
            <h3>Disabled State</h3>
            <Button disabled>Disabled</Button>
          </Card>

          <Card>
            <h3>Full Width</h3>
            <Button fullWidth>Full Width Button</Button>
          </Card>
        </div>
      </Section>

      {/* Section: Cards */}
      <Section title="Cards">
        <div className="component-grid">
          <Card>
            <h3>Default Card</h3>
            <p>Standard card with border and clean styling</p>
          </Card>

          <Card elevated>
            <h3>Elevated Card</h3>
            <p>Card with enhanced shadow for more prominence</p>
          </Card>

          <Card hoverable>
            <h3>Hoverable Card</h3>
            <p>Hover over this card to see the enhanced shadow effect</p>
          </Card>

          <Card className="feature-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div>
                <h3>Project Card</h3>
                <p>With badge indicator</p>
              </div>
              <Badge variant="success">Active</Badge>
            </div>
          </Card>
        </div>
      </Section>

      {/* Section: Inputs & Forms */}
      <Section title="Form Inputs">
        <Card>
          <form style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <Input
              label="Full Name"
              placeholder="John Doe"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="john@example.com"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />

            <Select
              label="Category"
              options={[
                { value: 'design', label: 'UI/UX Design' },
                { value: 'dev', label: 'Development' },
                { value: 'motion', label: 'Motion Design' },
                { value: 'content', label: 'Content' },
              ]}
              value={formData.category}
              onChange={(value) => setFormData({ ...formData, category: value })}
            />

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
                Skills & Tags
              </label>
              <TagInput
                tags={tags}
                onTagsChange={setTags}
                placeholder="Add a skill and press Enter"
                maxTags={10}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <Button variant="primary">Submit</Button>
              <Button variant="secondary">Reset</Button>
            </div>
          </form>
        </Card>
      </Section>

      {/* Section: Badges */}
      <Section title="Badges">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="error">Error</Badge>
          <Badge variant="info">Info</Badge>
          <Badge variant="success" size="lg">Large Badge</Badge>
          <Badge variant="success" closeable onClose={() => {}}>
            Closeable Badge
          </Badge>
        </div>
      </Section>

      {/* Section: Alerts */}
      <Section title="Alerts">
        <Alert type="success" title="Success!">
          Your changes have been saved successfully
        </Alert>

        <Alert type="warning" title="Warning">
          Please review your input before proceeding
        </Alert>

        <Alert type="error" title="Error Occurred">
          Something went wrong. Please try again later
        </Alert>

        <Alert type="info" title="Information">
          This is an informational message
        </Alert>

        <Alert type="success" title="Dismissible Alert" dismissible>
          Click the X button to close this alert
        </Alert>
      </Section>

      {/* Section: Avatars */}
      <Section title="Avatars">
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <Avatar src="https://ui-avatars.com/api/?name=John+Doe" alt="John Doe" size="sm" />
          <Avatar src="https://ui-avatars.com/api/?name=Jane+Smith" alt="Jane Smith" size="md" status="online" />
          <Avatar alt="Alex Johnson" size="lg" status="away" statusColor="yellow" />
          <Avatar alt="Sarah Williams" size="xl" status="offline" statusColor="red" />
        </div>
      </Section>

      {/* Section: Modals */}
      <Section title="Modals">
        <Button variant="primary" onClick={() => setIsModalOpen(true)}>
          Open Modal
        </Button>

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Create New Project"
          size="md"
          footer={
            <div style={{ display: 'flex', gap: '12px' }}>
              <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={() => setIsModalOpen(false)}>
                Create
              </Button>
            </div>
          }
        >
          <p>This is a modern modal component with smooth animations and backdrop blur.</p>
          <p style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>
            Modal supports title, content, and custom footer with actions.
          </p>
        </Modal>
      </Section>

      {/* Section: Loaders */}
      <Section title="Loading States">
        <div style={{ display: 'flex', gap: '48px', flexWrap: 'wrap', alignItems: 'center' }}>
          <Spinner size="md" text="Loading..." />

          <div>
            <p style={{ marginBottom: '12px', color: 'var(--text-tertiary)' }}>Skeleton Loader</p>
            <Skeleton count={3} height={12} width="200px" />
          </div>
        </div>
      </Section>

      {/* Section: Stepper */}
      <Section title="Stepper Component">
        <Card>
          <Stepper
            steps={['Personal Info', 'Account Setup', 'Verification', 'Complete']}
            activeStep={selectedStep}
            onStepChange={setSelectedStep}
          />
          <div style={{ marginTop: '24px' }}>
            <Button onClick={() => setSelectedStep(Math.min(selectedStep + 1, 3))}>
              Next
            </Button>
          </div>
        </Card>
      </Section>

      {/* Best Practices Section */}
      <Section title="Best Practices">
        <div className="component-grid">
          <Card>
            <h3>✅ Always Use Labels</h3>
            <p>Form controls should have associated labels for accessibility</p>
          </Card>

          <Card>
            <h3>✅ Show Feedback</h3>
            <p>Use alerts, badges, and spinners to communicate state changes</p>
          </Card>

          <Card>
            <h3>✅ Responsive by Default</h3>
            <p>All components are mobile-friendly and adapt to screen size</p>
          </Card>

          <Card>
            <h3>✅ Dark Mode Ready</h3>
            <p>Components automatically adapt to dark mode preferences</p>
          </Card>

          <Card>
            <h3>✅ Accessible</h3>
            <p>Built with keyboard navigation and screen reader support</p>
          </Card>

          <Card>
            <h3>✅ Animated</h3>
            <p>Smooth Framer Motion animations for delightful interactions</p>
          </Card>
        </div>
      </Section>

      {/* Copy Patterns Section */}
      <Section title="Quick Copy Patterns">
        <Card>
          <h3>Profile Card Pattern</h3>
          <ProfileCardExample />
        </Card>

        <Card>
          <h3>Settings Panel Pattern</h3>
          <SettingsPanelExample />
        </Card>
      </Section>
    </div>
  );
};

// Sub-components for patterns
const Section = ({ title, children }) => (
  <motion.section
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    style={{ marginBottom: '64px' }}
  >
    <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 'var(--font-bold)', marginBottom: '24px' }}>
      {title}
    </h2>
    {children}
  </motion.section>
);

const ProfileCardExample = () => (
  <div style={{ maxWidth: '300px' }}>
    <Card>
      <div style={{ textAlign: 'center' }}>
        <Avatar size="lg" alt="User" style={{ marginBottom: '16px' }} />
        <h3>Sarah Johnson</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '12px' }}>
          Product Designer
        </p>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          <Badge variant="success" size="sm">
            <Star size={12} />
            4.9/5
          </Badge>
          <Badge variant="info" size="sm">
            Pro Member
          </Badge>
        </div>
        <Button fullWidth>View Profile</Button>
      </div>
    </Card>
  </div>
);

const SettingsPanelExample = () => (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
      <span>Email Notifications</span>
      <input type="checkbox" defaultChecked />
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
      <span>Dark Mode</span>
      <input type="checkbox" />
    </div>
    <div style={{ display: 'flex', gap: '8px', marginTop: '24px' }}>
      <Button size="sm">Save Changes</Button>
      <Button size="sm" variant="secondary">
        Reset
      </Button>
    </div>
  </div>
);

export default ModernShowcase;

// CSS for showcase (add to component or separate file)
const showcaseStyles = `
.showcase-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 64px 24px;
}

.showcase-hero {
  text-align: center;
  margin-bottom: 80px;
}

.showcase-title {
  font-size: var(--text-5xl);
  font-weight: var(--font-bold);
  margin-bottom: 12px;
}

.showcase-subtitle {
  font-size: var(--text-lg);
  color: var(--text-secondary);
}

.component-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.feature-card {
  background: linear-gradient(135deg, var(--color-brand-50), var(--color-blue-50));
}

section {
  scroll-margin-top: 100px;
}

@media (max-width: 768px) {
  .showcase-container {
    padding: 40px 16px;
  }

  .showcase-title {
    font-size: var(--text-3xl);
  }

  .component-grid {
    grid-template-columns: 1fr;
  }
}
`;
