// Animation tokens for AlgoVerse design system

export const animations = {
  // Duration tokens (in milliseconds)
  duration: {
    instant: 0,
    fastest: 50,
    faster: 100,
    fast: 150,
    normal: 200,
    slow: 300,
    slower: 400,
    slowest: 500,
    '1s': 1000,
    '2s': 2000,
    '3s': 3000,
  },

  // Easing functions
  easing: {
    linear: 'linear',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    // Custom easings
    easeInQuad: 'cubic-bezier(0.55, 0.085, 0.68, 0.53)',
    easeOutQuad: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    easeInOutQuad: 'cubic-bezier(0.455, 0.03, 0.515, 0.955)',
    easeInCubic: 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
    easeOutCubic: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
    easeInOutCubic: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
    easeInQuart: 'cubic-bezier(0.895, 0.03, 0.685, 0.22)',
    easeOutQuart: 'cubic-bezier(0.165, 0.84, 0.44, 1)',
    easeInOutQuart: 'cubic-bezier(0.77, 0, 0.175, 1)',
    easeInExpo: 'cubic-bezier(0.95, 0.05, 0.795, 0.035)',
    easeOutExpo: 'cubic-bezier(0.19, 1, 0.22, 1)',
    easeInOutExpo: 'cubic-bezier(1, 0, 0, 1)',
    // Spring-like
    spring: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
    springSoft: 'cubic-bezier(0.25, 1, 0.5, 1)',
    springHard: 'cubic-bezier(0.1, 0.9, 0.2, 1.1)',
    // Bounce
    bounceIn: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    bounceOut: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    bounceInOut: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },

  // Predefined animation presets
  presets: {
    // Fade animations
    fadeIn: {
      duration: 'normal',
      easing: 'easeOut',
      keyframes: {
        from: { opacity: 0 },
        to: { opacity: 1 },
      },
    },
    fadeOut: {
      duration: 'fast',
      easing: 'easeIn',
      keyframes: {
        from: { opacity: 1 },
        to: { opacity: 0 },
      },
    },

    // Slide animations
    slideInFromTop: {
      duration: 'normal',
      easing: 'easeOut',
      keyframes: {
        from: { opacity: 0, transform: 'translateY(-10px)' },
        to: { opacity: 1, transform: 'translateY(0)' },
      },
    },
    slideInFromBottom: {
      duration: 'normal',
      easing: 'easeOut',
      keyframes: {
        from: { opacity: 0, transform: 'translateY(10px)' },
        to: { opacity: 1, transform: 'translateY(0)' },
      },
    },
    slideInFromLeft: {
      duration: 'normal',
      easing: 'easeOut',
      keyframes: {
        from: { opacity: 0, transform: 'translateX(-10px)' },
        to: { opacity: 1, transform: 'translateX(0)' },
      },
    },
    slideInFromRight: {
      duration: 'normal',
      easing: 'easeOut',
      keyframes: {
        from: { opacity: 0, transform: 'translateX(10px)' },
        to: { opacity: 1, transform: 'translateX(0)' },
      },
    },

    // Scale animations
    scaleIn: {
      duration: 'fast',
      easing: 'easeOut',
      keyframes: {
        from: { opacity: 0, transform: 'scale(0.95)' },
        to: { opacity: 1, transform: 'scale(1)' },
      },
    },
    scaleOut: {
      duration: 'fast',
      easing: 'easeIn',
      keyframes: {
        from: { opacity: 1, transform: 'scale(1)' },
        to: { opacity: 0, transform: 'scale(0.95)' },
      },
    },

    // Spin animation (for loading)
    spin: {
      duration: '1s',
      easing: 'linear',
      keyframes: {
        from: { transform: 'rotate(0deg)' },
        to: { transform: 'rotate(360deg)' },
      },
      iterationCount: 'infinite',
    },

    // Pulse animation
    pulse: {
      duration: '2s',
      easing: 'easeInOut',
      keyframes: {
        '0%, 100%': { opacity: 1 },
        '50%': { opacity: 0.5 },
      },
      iterationCount: 'infinite',
    },

    // Bounce animation
    bounce: {
      duration: '1s',
      easing: 'easeInOut',
      keyframes: {
        '0%, 100%': { transform: 'translateY(0)' },
        '50%': { transform: 'translateY(-10px)' },
      },
      iterationCount: 'infinite',
    },

    // Shake animation (for errors)
    shake: {
      duration: '500ms',
      easing: 'easeInOut',
      keyframes: {
        '0%, 100%': { transform: 'translateX(0)' },
        '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-4px)' },
        '20%, 40%, 60%, 80%': { transform: 'translateX(4px)' },
      },
    },

    // Slide up and fade (for toasts/modals)
    slideUpFadeIn: {
      duration: 'normal',
      easing: 'easeOut',
      keyframes: {
        from: { opacity: 0, transform: 'translateY(20px)' },
        to: { opacity: 1, transform: 'translateY(0)' },
      },
    },
    slideDownFadeOut: {
      duration: 'fast',
      easing: 'easeIn',
      keyframes: {
        from: { opacity: 1, transform: 'translateY(0)' },
        to: { opacity: 0, transform: 'translateY(20px)' },
      },
    },

    // Expand/collapse height
    expandHeight: {
      duration: 'normal',
      easing: 'easeOut',
      keyframes: {
        from: { height: 0, opacity: 0 },
        to: { height: 'auto', opacity: 1 },
      },
    },
    collapseHeight: {
      duration: 'normal',
      easing: 'easeIn',
      keyframes: {
        from: { height: 'auto', opacity: 1 },
        to: { height: 0, opacity: 0 },
      },
    },

    // Visualization-specific animations
    nodeHighlight: {
      duration: 'fast',
      easing: 'easeOut',
      keyframes: {
        from: { transform: 'scale(1)', boxShadow: 'none' },
        to: { transform: 'scale(1.1)', boxShadow: '0 0 0 4px rgb(59 77 255 / 0.4)' },
      },
    },
    nodeUnHighlight: {
      duration: 'normal',
      easing: 'easeInOut',
      keyframes: {
        from: { transform: 'scale(1.1)', boxShadow: '0 0 0 4px rgb(59 77 255 / 0.4)' },
        to: { transform: 'scale(1)', boxShadow: 'none' },
      },
    },
    edgeDraw: {
      duration: 'slow',
      easing: 'easeInOut',
      keyframes: {
        from: { strokeDashoffset: '100%' },
        to: { strokeDashoffset: '0%' },
      },
    },
    pulseGlow: {
      duration: '2s',
      easing: 'easeInOut',
      keyframes: {
        '0%, 100%': { boxShadow: '0 0 0 0 rgb(59 77 255 / 0.4)' },
        '50%': { boxShadow: '0 0 0 10px rgb(59 77 255 / 0)' },
      },
      iterationCount: 'infinite',
    },
  },
} as const;

export type Animations = typeof animations;
export type DurationKey = keyof typeof animations.duration;
export type EasingKey = keyof typeof animations.easing;
export type PresetKey = keyof typeof animations.presets;
