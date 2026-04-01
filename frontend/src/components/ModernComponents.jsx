import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, X, AlertCircle, CheckCircle, Info } from 'lucide-react';
import './ModernComponents.css';

/* ============================================
   BUTTON COMPONENT
   ============================================ */
export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  icon: Icon,
  iconPosition = 'left',
  className = '',
  ...props
}) => {
  const variantClass = `btn-${variant}`;
  const sizeClass = `btn-${size}`;
  const widthClass = fullWidth ? 'btn-full-width' : '';

  return (
    <motion.button
      whileHover={{ y: -2 }}
      whileTap={{ y: 0 }}
      className={`btn ${variantClass} ${sizeClass} ${widthClass} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="btn-spinner" />}
      {Icon && iconPosition === 'left' && <Icon size={18} />}
      {children}
      {Icon && iconPosition === 'right' && <Icon size={18} />}
    </motion.button>
  );
};

/* ============================================
   CARD COMPONENT
   ============================================ */
export const Card = ({
  children,
  elevated = false,
  hoverable = true,
  className = '',
  ...props
}) => {
  const elevatedClass = elevated ? 'card-elevated' : '';
  const hoverableClass = hoverable ? 'card-hoverable' : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`card ${elevatedClass} ${hoverableClass} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};

/* ============================================
   INPUT FIELD COMPONENT
   ============================================ */
export const Input = React.forwardRef(({
  label,
  error,
  success,
  helper,
  icon: Icon,
  disabled = false,
  required = false,
  className = '',
  ...props
}, ref) => {
  const [focused, setFocused] = useState(false);

  return (
    <div className="input-wrapper">
      {label && (
        <label className={`input-label ${required ? 'input-label-required' : ''}`}>
          {label}
        </label>
      )}
      <div className={`input-container ${Icon ? 'input-with-icon' : ''} ${focused ? 'input-focused' : ''}`}>
        {Icon && <Icon className="input-icon" size={18} />}
        <input
          ref={ref}
          className={`input ${error ? 'input-error' : ''} ${success ? 'input-success' : ''} ${className}`}
          disabled={disabled}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...props}
        />
      </div>
      {error && <div className="input-error-message">{error}</div>}
      {success && <div className="input-success-message">{success}</div>}
      {helper && <div className="input-helper-message">{helper}</div>}
    </div>
  );
});

Input.displayName = 'Input';

/* ============================================
   SELECT COMPONENT
   ============================================ */
export const Select = ({
  label,
  options,
  value,
  onChange,
  error,
  required = false,
  placeholder = 'Select an option...',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className="select-wrapper">
      {label && <label className={`input-label ${required ? 'input-label-required' : ''}`}>{label}</label>}
      <motion.div
        className={`select-container ${isOpen ? 'select-open' : ''} ${error ? 'select-error' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="select-trigger">
          <span className={`select-value ${!selectedOption ? 'select-placeholder' : ''}`}>
            {selectedOption?.label || placeholder}
          </span>
          <motion.div animate={{ rotate: isOpen ? 180 : 0 }}>
            <ChevronDown size={18} />
          </motion.div>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="select-dropdown"
            >
              {options.map(option => (
                <motion.div
                  key={option.value}
                  className={`select-option ${value === option.value ? 'select-option-selected' : ''}`}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  whileHover={{ backgroundColor: 'var(--bg-hover)' }}
                >
                  {option.label}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      {error && <div className="input-error-message">{error}</div>}
    </div>
  );
};

/* ============================================
   BADGE COMPONENT
   ============================================ */
export const Badge = ({
  children,
  variant = 'success',
  size = 'md',
  icon: Icon,
  onClick,
  closeable = false,
  onClose,
  className = '',
  ...props
}) => {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  const handleClose = () => {
    setVisible(false);
    onClose?.();
  };

  return (
    <motion.span
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
      className={`badge badge-${variant} badge-${size} ${className}`}
      onClick={onClick}
      {...props}
    >
      {Icon && <Icon size={size === 'sm' ? 14 : 16} />}
      <span>{children}</span>
      {closeable && (
        <button className="badge-close" onClick={(e) => { e.stopPropagation(); handleClose(); }}>
          <X size={14} />
        </button>
      )}
    </motion.span>
  );
};

/* ============================================
   ALERT COMPONENT
   ============================================ */
export const Alert = ({
  children,
  type = 'info',
  title,
  dismissible = true,
  className = '',
  icon: IconComponent,
  ...props
}) => {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  const defaultIcons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertCircle,
    info: Info,
  };

  const Icon = IconComponent || defaultIcons[type];

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={`alert alert-${type} ${className}`}
      {...props}
    >
      <div className="alert-content">
        <div className="alert-icon">
          <Icon size={20} />
        </div>
        <div className="alert-message">
          {title && <h4 className="alert-title">{title}</h4>}
          <p className="alert-text">{children}</p>
        </div>
      </div>
      {dismissible && (
        <button className="alert-close" onClick={() => setVisible(false)}>
          <X size={18} />
        </button>
      )}
    </motion.div>
  );
};

/* ============================================
   MODAL COMPONENT
   ============================================ */
export const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  showClose = true,
  className = '',
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className={`modal modal-${size} ${className}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              {title && <h2 className="modal-title">{title}</h2>}
              {showClose && (
                <button className="modal-close" onClick={onClose}>
                  <X size={24} />
                </button>
              )}
            </div>
            <div className="modal-body">
              {children}
            </div>
            {footer && <div className="modal-footer">{footer}</div>}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

/* ============================================
   DROPDOWN COMPONENT
   ============================================ */
export const Dropdown = ({
  trigger,
  children,
  align = 'left',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`dropdown ${className}`}>
      <div className="dropdown-trigger" onClick={() => setIsOpen(!isOpen)}>
        {trigger}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`dropdown-menu dropdown-${align}`}
            onClick={() => setIsOpen(false)}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ============================================
   AVATAR COMPONENT
   ============================================ */
export const Avatar = ({
  src,
  alt = 'Avatar',
  size = 'md',
  status,
  statusColor = 'green',
  className = '',
}) => {
  const sizeClass = `avatar-${size}`;

  return (
    <div className={`avatar ${sizeClass} ${className}`}>
      {src ? (
        <img src={src} alt={alt} className="avatar-image" />
      ) : (
        <div className="avatar-placeholder">
          {alt.charAt(0).toUpperCase()}
        </div>
      )}
      {status && <div className={`avatar-status avatar-status-${statusColor}`} />}
    </div>
  );
};

/* ============================================
   TAG INPUT COMPONENT
   ============================================ */
export const TagInput = ({
  tags = [],
  onTagsChange,
  placeholder = 'Add tags...',
  maxTags,
  className = '',
}) => {
  const [inputValue, setInputValue] = useState('');

  const handleAddTag = () => {
    if (inputValue.trim() && (!maxTags || tags.length < maxTags)) {
      if (!tags.includes(inputValue)) {
        onTagsChange([...tags, inputValue]);
        setInputValue('');
      }
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    onTagsChange(tags.filter(tag => tag !== tagToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      handleRemoveTag(tags[tags.length - 1]);
    }
  };

  return (
    <div className={`tag-input-wrapper ${className}`}>
      <div className="tag-input-container">
        {tags.map(tag => (
          <motion.span
            key={tag}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="tag"
          >
            {tag}
            <button onClick={() => handleRemoveTag(tag)} className="tag-remove">
              <X size={14} />
            </button>
          </motion.span>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="tag-input"
          disabled={maxTags && tags.length >= maxTags}
        />
      </div>
    </div>
  );
};

/* ============================================
   SKELETON LOADER COMPONENT
   ============================================ */
export const Skeleton = ({
  count = 1,
  height = 20,
  width = '100%',
  circle = false,
  className = '',
}) => {
  return (
    <>
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          className={`skeleton ${circle ? 'skeleton-circle' : ''} ${className}`}
          style={{
            height: circle ? width : height,
            width: width,
            borderRadius: circle ? '50%' : '4px',
            marginBottom: i < count - 1 ? '12px' : 0,
          }}
        />
      ))}
    </>
  );
};

/* ============================================
   TOAST NOTIFICATION COMPONENT
   ============================================ */
export const Toast = ({
  message,
  type = 'info',
  duration = 4000,
  onClose,
  icon: IconComponent,
}) => {
  const [isExiting, setIsExiting] = useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(onClose, 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const defaultIcons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertCircle,
    info: Info,
  };

  const Icon = IconComponent || defaultIcons[type];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, x: 0 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      exit={{ opacity: 0, y: 20, x: 100 }}
      className={`toast toast-${type} ${isExiting ? 'toast-exiting' : ''}`}
    >
      <Icon size={20} />
      <span>{message}</span>
      <button onClick={() => { setIsExiting(true); setTimeout(onClose, 300); }} className="toast-close">
        <X size={18} />
      </button>
    </motion.div>
  );
};

/* ============================================
   LOADING SPINNER COMPONENT
   ============================================ */
export const Spinner = ({
  size = 'md',
  color = 'brand',
  text,
}) => {
  const sizeClass = `spinner-${size}`;

  return (
    <div className="spinner-wrapper">
      <div className={`spinner ${sizeClass} spinner-${color}`} />
      {text && <p className="spinner-text">{text}</p>}
    </div>
  );
};

/* ============================================
   STEPPER COMPONENT
   ============================================ */
export const Stepper = ({
  steps,
  activeStep = 0,
  onStepChange,
  variant = 'horizontal',
}) => {
  return (
    <div className={`stepper stepper-${variant}`}>
      {steps.map((step, index) => (
        <div key={index} className="stepper-item">
          <motion.div
            className={`stepper-circle ${index === activeStep ? 'stepper-active' : ''} ${index < activeStep ? 'stepper-completed' : ''}`}
            whileHover={{ scale: 1.05 }}
            onClick={() => onStepChange?.(index)}
          >
            {index < activeStep ? <CheckCircle size={20} /> : <span>{index + 1}</span>}
          </motion.div>
          <p className={`stepper-label ${index === activeStep ? 'stepper-label-active' : ''}`}>
            {step}
          </p>
          {index < steps.length - 1 && <div className="stepper-line" />}
        </div>
      ))}
    </div>
  );
};

export default {
  Button,
  Card,
  Input,
  Select,
  Badge,
  Alert,
  Modal,
  Dropdown,
  Avatar,
  TagInput,
  Skeleton,
  Toast,
  Spinner,
  Stepper,
};
