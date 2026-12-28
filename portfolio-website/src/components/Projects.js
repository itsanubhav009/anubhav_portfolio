import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import styled, { keyframes, css, createGlobalStyle } from 'styled-components';
import currentDateTime from '../utils/currentDateTime';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useScrollReveal, variants } from '../utils/scrollReveal';

// Global styles for CRT effects
const CRTEffects = createGlobalStyle`
  .low-performance-mode .crt-effect,
  .low-performance-mode .scanline,
  .low-performance-mode .flicker-animation,
  .low-performance-mode .glitch-effect {
    animation: none !important;
    background: none !important;
    text-shadow: none !important;
    box-shadow: none !important;
    transform: none !important;
  }
`;

// Optimized SVG components with added neon effect
const IconGitHub = ({ className }) => (
  <svg 
    className={className}
    xmlns="http://www.w3.org/2000/svg" 
    role="img" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2"
    style={{ filter: 'drop-shadow(0 0 2px currentColor)' }}
  >
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
  </svg>
);

const IconExternal = ({ className }) => (
  <svg 
    className={className}
    xmlns="http://www.w3.org/2000/svg" 
    role="img" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2"
    style={{ filter: 'drop-shadow(0 0 2px currentColor)' }}
  >
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
    <polyline points="15 3 21 3 21 9"></polyline>
    <line x1="10" y1="14" x2="21" y2="3"></line>
  </svg>
);

const IconFolder = ({ className }) => (
  <svg 
    className={className}
    xmlns="http://www.w3.org/2000/svg" 
    role="img" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2"
    style={{ filter: 'drop-shadow(0 0 5px currentColor)' }}
  >
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
  </svg>
);

const IconClose = ({ className }) => (
  <svg 
    className={className}
    xmlns="http://www.w3.org/2000/svg" 
    role="img" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2"
    style={{ filter: 'drop-shadow(0 0 2px currentColor)' }}
  >
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

// Icon for performance mode toggle
const IconPerformance = ({ className }) => (
  <svg 
    className={className}
    xmlns="http://www.w3.org/2000/svg" 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    style={{ filter: 'drop-shadow(0 0 2px currentColor)' }}
  >
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
  </svg>
);

// Enhanced animation keyframes
const scanline = keyframes`
  0% { transform: translateY(-100%); opacity: 0.7; }
  100% { transform: translateY(100%); opacity: 0.7; }
`;

const flicker = keyframes`
  0%, 100% { opacity: 1; }
  92% { opacity: 1; }
  93% { opacity: 0.8; }
  94% { opacity: 1; }
  96% { opacity: 0.9; }
  98% { opacity: 1; }
`;

const glitch = keyframes`
  0% {
    clip-path: inset(20% 0 32% 0);
    transform: translate(-2px, 2px);
  }
  20% {
    clip-path: inset(43% 0 22% 0);
    transform: translate(2px, -2px);
  }
  40% {
    clip-path: inset(76% 0 3% 0);
    transform: translate(1px, 1px);
  }
  60% {
    clip-path: inset(12% 0 66% 0);
    transform: translate(-1px, -1px);
  }
  80% {
    clip-path: inset(52% 0 33% 0);
    transform: translate(2px, 2px);
  }
  100% {
    clip-path: inset(20% 0 32% 0);
    transform: translate(-2px, 2px);
  }
`;

const glow = keyframes`
  0%, 100% { text-shadow: 0 0 5px rgba(100, 255, 218, 0.5), 0 0 10px rgba(100, 255, 218, 0.3), 0 0 15px rgba(100, 255, 218, 0.2); }
  50% { text-shadow: 0 0 10px rgba(100, 255, 218, 0.8), 0 0 20px rgba(100, 255, 218, 0.5), 0 0 30px rgba(100, 255, 218, 0.3); }
`;

const blink = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
`;

const float = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
`;

const gradientShift = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const rotate3d = keyframes`
  0% { transform: rotateX(0deg) rotateY(0deg); }
  50% { transform: rotateX(5deg) rotateY(5deg); }
  100% { transform: rotateX(0deg) rotateY(0deg); }
`;

// Define a styled component for the loading bar
const LoadingBar = styled.span`
  position: absolute;
  bottom: -10px;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, transparent, #64ffda, transparent);
  ${props => css`
    animation: ${gradientShift} 2s linear infinite;
  `}
`;

// Retro effects
const retroGrid = css`
  background-image: 
    linear-gradient(rgba(100, 255, 218, 0.1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(100, 255, 218, 0.1) 1px, transparent 1px);
  background-size: 20px 20px;
  background-position: center center;
`;

const neonText = css`
  color: #fff;
  text-shadow: 
    0 0 5px rgba(100, 255, 218, 0.5),
    0 0 10px rgba(100, 255, 218, 0.3),
    0 0 15px rgba(100, 255, 218, 0.2);
`;

const neonBorder = css`
  border-color: ${props => props.theme.colors.teal};
  box-shadow: 
    0 0 5px rgba(100, 255, 218, 0.5),
    0 0 10px rgba(100, 255, 218, 0.3) inset;
`;

const synthwaveGradient = css`
  background: linear-gradient(
    90deg, 
    #ff00cc 0%, 
    #333399 40%, 
    #00ccff 80%, 
    #64ffda 100%
  );
  background-size: 300% 300%;
  ${props => css`
    animation: ${gradientShift} 10s ease infinite;
  `}
`;

const crtEffect = css`
  &::before {
    content: " ";
    display: block;
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    right: 0;
    background: linear-gradient(
      to bottom,
      rgba(18, 16, 16, 0) 50%,
      rgba(0, 0, 0, 0.1) 50%
    );
    background-size: 100% 4px;
    z-index: 100;
    pointer-events: none;
    opacity: 0.15;
  }

  &::after {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: radial-gradient(
      circle at center,
      transparent 60%,
      rgba(10, 25, 47, 0.4) 100%
    );
    pointer-events: none;
    z-index: 101;
    opacity: 0.3;
  }
`;

// 3D effect mixins
const card3dEffect = css`
  transform-style: preserve-3d;
  perspective: 1000px;
  transition: transform 0.5s ease;
  
  .low-performance-mode & {
    transform: none !important;
    transition: none !important;
  }
  
  &:hover {
    transform: translateZ(10px) rotateX(2deg) rotateY(2deg);
  }
`;

// Main page container with CRT effects
const PageContainer = styled.div`
  width: 100%;
  min-height: 100vh;
  overflow-y: auto;
  background-color: ${props => props.theme.colors.navy};
  position: relative;
  
  /* CRT background effect */
  &::before {
    content: '';
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: 
      repeating-linear-gradient(
        to bottom,
        rgba(0, 0, 0, 0.05),
        rgba(0, 0, 0, 0.05) 1px,
        transparent 1px,
        transparent 2px
      );
    z-index: 999;
    pointer-events: none;
    opacity: 0.3;
    ${props => css`
      animation: ${flicker} 15s infinite;
    `}
    
    .low-performance-mode & {
      display: none;
    }
  }
  
  /* CRT vignette */
  &::after {
    content: '';
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: radial-gradient(
      circle at center,
      transparent 40%,
      rgba(0, 0, 0, 0.3) 100%
    );
    pointer-events: none;
    z-index: 998;
    
    .low-performance-mode & {
      display: none;
    }
  }
`;

const StyledProjectsSection = styled.section`
  max-width: 1200px;
  position: relative;
  margin: 0 auto;
  padding: 40px 20px;
  height: 100%;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: radial-gradient(ellipse at top, rgba(10, 25, 47, 0.3) 0%, rgba(10, 25, 47, 0) 70%);
    pointer-events: none;
    z-index: -1;
  }
`;

const RetroGlow = styled.div`
  position: absolute;
  top: 10%;
  left: 50%;
  transform: translateX(-50%);
  width: 80%;
  height: 600px;
  background: radial-gradient(
    ellipse at center,
    rgba(100, 255, 218, 0.15) 0%,
    rgba(100, 255, 218, 0.05) 40%,
    transparent 80%
  );
  z-index: -1;
  opacity: 0.7;
  filter: blur(80px);
  ${props => css`
    animation: ${float} 5s ease-in-out infinite;
  `}
  
  .low-performance-mode & {
    animation: none;
  }
`;

const GlitchContainer = styled(motion.div)`
  position: relative;
  overflow: visible;
  
  &.glitching::before {
    content: attr(data-text);
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    opacity: 0.8;
    ${props => css`
      animation: ${glitch} 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) both infinite;
    `}
    animation-delay: 0.1s;
    z-index: -1;
    
    .low-performance-mode & {
      display: none;
    }
  }
`;

const PerformanceModeToggle = styled.button`
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(10, 25, 47, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid ${props => props.theme.colors.teal};
  color: ${props => props.theme.colors.teal};
  cursor: pointer;
  z-index: 1000;
  transition: all 0.3s ease;
  box-shadow: 0 0 10px rgba(100, 255, 218, 0.3);
  
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 0 15px rgba(100, 255, 218, 0.5);
  }
  
  &::after {
    content: '${props => props.isActive ? "High Performance Mode" : "Low Performance Mode"}';
    position: absolute;
    right: 50px;
    white-space: nowrap;
    background: rgba(10, 25, 47, 0.9);
    padding: 5px 10px;
    border-radius: 4px;
    font-size: 12px;
    opacity: 0;
    transition: opacity 0.3s ease;
    pointer-events: none;
  }
  
  &:hover::after {
    opacity: 1;
  }
  
  svg {
    width: 20px;
    height: 20px;
    color: ${props => props.isActive ? props.theme.colors.teal : props.theme.colors.lightSlate};
  }
`;

const StyledProjectsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  
  h2 {
    display: flex;
    align-items: center;
    position: relative;
    margin: 10px 0 40px;
    width: 100%;
    font-size: clamp(26px, 5vw, 32px);
    white-space: nowrap;
    color: #fff;
    ${neonText}
    ${props => css`
      animation: ${glow} 4s ease-in-out infinite;
    `}
    
    .low-performance-mode & {
      animation: none;
    }
    
    &::before {
      content: '> ';
      color: ${props => props.theme.colors.teal};
      margin-right: 10px;
      ${props => css`
        animation: ${blink} 1s step-end infinite;
      `}
      
      .low-performance-mode & {
        animation: none;
      }
    }
    
    &::after {
      content: '';
      display: block;
      position: relative;
      width: 300px;
      height: 2px;
      margin-left: 20px;
      ${synthwaveGradient}
      box-shadow: 0 0 10px ${props => props.theme.colors.teal};
      
      .low-performance-mode & {
        animation: none;
        background: ${props => props.theme.colors.teal};
      }
      
      @media (max-width: 768px) {
        width: 100%;
      }
    }
  }
`;

const StyledFilterControls = styled.div`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 40px;
  position: relative;
  padding: 20px 0;
  
  &::before, &::after {
    content: '';
    position: absolute;
    left: 0;
    width: 100%;
    height: 2px;
    ${synthwaveGradient}
    opacity: 0.7;
    box-shadow: 0 0 15px rgba(100, 255, 218, 0.2);
    
    .low-performance-mode & {
      animation: none;
      background: ${props => props.theme.colors.teal};
    }
  }
  
  &::before { top: 0; }
  &::after { bottom: 0; }
`;

const StyledFilterButton = styled.button`
  background: ${props => props.active ? 'rgba(100, 255, 218, 0.1)' : 'transparent'};
  color: ${props => props.active ? props.theme.colors.teal : props.theme.colors.slate};
  border: 1px solid ${props => props.active ? props.theme.colors.teal : 'transparent'};
  border-radius: 4px;
  padding: 0.75rem 1rem;
  font-family: ${props => props.theme.fonts.mono};
  font-size: 13px;
  transition: all 0.2s ease;
  cursor: pointer;
  position: relative;
  text-transform: uppercase;
  letter-spacing: 1px;
  transform-style: preserve-3d;
  
  ${props => props.active && css`
    box-shadow: 0 0 15px rgba(100, 255, 218, 0.3);
    text-shadow: 0 0 5px rgba(100, 255, 218, 0.5);
  `}
  
  &:hover {
    background-color: rgba(100, 255, 218, 0.1);
    color: ${props => props.theme.colors.teal};
    transform: translateY(-2px) translateZ(5px);
    box-shadow: 0 0 15px rgba(100, 255, 218, 0.2);
    
    .low-performance-mode & {
      transform: translateY(-2px);
    }
  }
  
  &::before {
    content: '[ ';
    opacity: ${props => props.active ? 1 : 0};
    transition: opacity 0.2s ease;
  }
  
  &::after {
    content: ' ]';
    opacity: ${props => props.active ? 1 : 0};
    transition: opacity 0.2s ease;
  }
  
  &:hover::before,
  &:hover::after {
    opacity: 1;
  }
`;

// Projects Grid with 3D perspective
const StyledProjectsGrid = styled(motion.div)`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 30px;
  position: relative;
  perspective: 1000px;
  
  @media (max-width: 1200px) {
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  }
  
  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  }
  
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

// Enhanced project card with 3D effects and CRT styling
const StyledProjectCard = styled(motion.div)`
  position: relative;
  height: ${props => props.isExpanded ? 'auto' : '420px'};
  background-color: rgba(17, 34, 64, 0.45);
  border-radius: 4px;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  overflow: hidden;
  box-shadow: ${props => props.isExpanded 
    ? '0 20px 40px -15px rgba(2, 12, 27, 0.8), 0 0 25px rgba(100, 255, 218, 0.5)'
    : '0 10px 30px -15px rgba(2, 12, 27, 0.7)'};
  backdrop-filter: blur(10px);
  cursor: ${props => props.isExpanded ? 'default' : 'pointer'};
  grid-column: ${props => props.isExpanded ? '1 / -1' : 'auto'};
  z-index: ${props => props.isExpanded ? 5 : 1};
  max-width: ${props => props.isExpanded ? '100%' : 'none'};
  ${props => !props.isExpanded && card3dEffect}
  transform-origin: center center;
  
  /* CRT screen effect */
  ${crtEffect}
  
  /* Enhanced scanlines on hover */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: repeating-linear-gradient(
      to bottom,
      rgba(0, 0, 0, 0.05),
      rgba(0, 0, 0, 0.05) 1px,
      transparent 1px,
      transparent 2px
    );
    pointer-events: none;
    z-index: 10;
    opacity: 0.3;
    
    .low-performance-mode & {
      display: none;
    }
  }
  
  /* Neon border effect */
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    border: 2px solid ${props => props.theme.colors.teal};
    border-radius: 4px;
    opacity: ${props => props.isExpanded ? 0.8 : 0.5};
    pointer-events: none;
    z-index: 11;
    box-shadow: ${props => props.isExpanded 
      ? '0 0 25px rgba(100, 255, 218, 0.5)' 
      : '0 0 15px rgba(100, 255, 218, 0.3)'};
    
    ${props => !props.isExpanded && css`
      animation: ${glow} 4s infinite;
    `}
    
    .low-performance-mode & {
      animation: none;
    }
  }
  
  /* Animated scanline */
  .scanline {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 3px;
    background-color: rgba(100, 255, 218, 0.4);
    box-shadow: 0 0 8px rgba(100, 255, 218, 0.4);
    ${props => css`
      animation: ${scanline} 6s linear infinite;
    `}
    pointer-events: none;
    z-index: 12;
    
    .low-performance-mode & {
      display: none;
    }
  }
  
  /* Enhanced hover state */
  &:hover {
    transform: ${props => props.isExpanded 
      ? 'none' 
      : 'translateY(-7px) rotateX(3deg) rotateY(3deg) scale(1.02)'};
    box-shadow: ${props => props.isExpanded 
      ? '0 20px 40px -15px rgba(2, 12, 27, 0.8), 0 0 25px rgba(100, 255, 218, 0.5)'
      : '0 20px 30px -15px rgba(2, 12, 27, 0.7), 0 0 20px rgba(100, 255, 218, 0.4)'};
    
    .low-performance-mode & {
      transform: ${props => props.isExpanded ? 'none' : 'translateY(-7px)'};
    }
    
    .project-image {
      filter: grayscale(0%) brightness(1.1) contrast(1.2) saturate(1.2);
      transform: ${props => props.isExpanded ? 'none' : 'scale(1.05)'};
    }
    
    .project-title {
      color: ${props => props.theme.colors.teal};
      text-shadow: 0 0 8px rgba(100, 255, 218, 0.5);
    }
    
    .view-more {
      opacity: 1;
      transform: translateY(0);
    }
    
    /* Enhanced border glow on hover */
    &::after {
      opacity: 0.8;
      box-shadow: 0 0 20px rgba(100, 255, 218, 0.5);
    }
  }
  
  /* Flicker animation */
  ${props => !props.isExpanded && css`
    animation: ${flicker} 15s infinite;
  `}
  
  .low-performance-mode & {
    animation: none;
  }
`;

const StyledProjectInner = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: flex-start;
  position: relative;
  height: 100%;
  padding: 0;
  border-radius: 4px;
  transition: transform 0.3s ease;
  overflow-y: auto;
  background-color: transparent;
  
  /* Styling scrollbar for webkit browsers */
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(10, 25, 47, 0.2);
    border-radius: 0 4px 4px 0;
  }
  
  &::-webkit-scrollbar-thumb {
    background: ${props => props.theme.colors.teal};
    border-radius: 10px;
    opacity: 0.7;
  }
  
  /* Firefox scrollbar */
  scrollbar-width: thin;
  scrollbar-color: ${props => props.theme.colors.teal} rgba(10, 25, 47, 0.2);
  
  /* Enhanced CRT scan effect */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    ${retroGrid}
    opacity: 0.07;
    pointer-events: none;
    z-index: 0;
    
    .low-performance-mode & {
      display: none;
    }
  }
`;

const StyledProjectImage = styled.div`
  position: relative;
  width: 100%;
  height: 180px;
  overflow: hidden;
  transform-style: preserve-3d;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: grayscale(30%) brightness(0.9) contrast(1.1) saturate(1.2);
    transition: all 0.4s ease;
  }
  
  .image-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      to bottom,
      rgba(10, 25, 47, 0.1),
      rgba(10, 25, 47, 0.8)
    );
    z-index: 1;
  }
  
  /* Retro scanline effect */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: repeating-linear-gradient(
      to bottom,
      rgba(100, 255, 218, 0.05),
      rgba(100, 255, 218, 0.05) 1px,
      transparent 1px,
      transparent 2px
    );
    z-index: 3;
    pointer-events: none;
    opacity: 0.7;
    
    .low-performance-mode & {
      display: none;
    }
  }
  
  /* Vignette effect */
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: radial-gradient(
      ellipse at center,
      transparent 0%,
      rgba(10, 25, 47, 0.4) 90%
    );
    opacity: 0.5;
    z-index: 2;
    pointer-events: none;
  }
  
  .category-tag {
    position: absolute;
    top: 10px;
    right: 10px;
    background: rgba(10, 25, 47, 0.6);
    color: ${props => props.theme.colors.teal};
    font-family: ${props => props.theme.fonts.mono};
    font-size: 11px;
    padding: 4px 8px;
    border-radius: 3px;
    z-index: 10;
    border: 1px solid ${props => props.theme.colors.teal};
    text-transform: uppercase;
    box-shadow: 0 0 10px rgba(100, 255, 218, 0.3);
    transform: translateZ(5px);
    ${props => css`
      animation: ${glow} 4s infinite;
    `}
    
    .low-performance-mode & {
      animation: none;
      transform: none;
    }
  }
`;

const StyledProjectHeader = styled.div`
  width: 100%;
  position: relative;
  z-index: 1;
  padding: 1.75rem 1.75rem 0;
  
  .project-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
  }
  
  .folder {
    color: ${props => props.theme.colors.teal};
    svg {
      width: 35px;
      height: 35px;
      filter: drop-shadow(0 0 5px rgba(100, 255, 218, 0.5));
      ${props => css`
        animation: ${float} 3s ease-in-out infinite;
      `}
      
      .low-performance-mode & {
        animation: none;
      }
    }
  }
  
  .project-links {
    display: flex;
    align-items: center;
    color: ${props => props.theme.colors.lightSlate};
    gap: 10px;
    
    a {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 5px 7px;
      transition: all 0.2s ease;
      cursor: pointer;
      
      svg {
        width: 20px;
        height: 20px;
        transition: all 0.2s ease;
      }
      
      &:hover {
        color: ${props => props.theme.colors.teal};
        transform: translateY(-3px);
        
        svg {
          filter: drop-shadow(0 0 5px rgba(100, 255, 218, 0.5));
        }
      }
    }
  }
  
  .project-title {
    margin: 0 0 10px;
    font-size: clamp(18px, 5vw, 22px);
    color: ${props => props.theme.colors.lightestSlate};
    font-family: ${props => props.theme.fonts.mono};
    text-transform: uppercase;
    letter-spacing: 1px;
    transition: all 0.25s;
    text-shadow: 0 0 5px rgba(100, 255, 218, 0.3);
    transform: translateZ(5px);
    
    .low-performance-mode & {
      transform: none;
    }
    
    &::before {
      content: '> ';
      color: ${props => props.theme.colors.teal};
      font-family: ${props => props.theme.fonts.mono};
      ${props => css`
        animation: ${blink} 1s step-end infinite;
      `}
      
      .low-performance-mode & {
        animation: none;
      }
    }
  }
  
  .project-description {
    color: ${props => props.theme.colors.slate};
    font-size: 14px;
    line-height: 1.5;
    margin-bottom: 15px;
    font-family: ${props => props.theme.fonts.mono};
    padding: 10px;
    border-left: 2px solid ${props => props.theme.colors.teal};
    background-color: rgba(10, 25, 47, 0.3);
    border-radius: 2px;
    box-shadow: 0 0 10px rgba(100, 255, 218, 0.1) inset;
    transform: translateZ(3px);
    
    .low-performance-mode & {
      transform: none;
    }
  }
`;

const StyledTechList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0;
  margin: 15px 0 0;
  list-style: none;
  position: relative;
  z-index: 1;
  
  li {
    font-family: ${props => props.theme.fonts.mono};
    font-size: 12px;
    color: ${props => props.theme.colors.lightSlate};
    padding: 3px 7px;
    border-radius: 3px;
    background-color: rgba(100, 255, 218, 0.07);
    transition: all 0.2s ease;
    border: 1px solid rgba(100, 255, 218, 0.2);
    transform: translateZ(5px);
    
    .low-performance-mode & {
      transform: none;
    }
    
    &:hover {
      background-color: rgba(100, 255, 218, 0.1);
      color: ${props => props.theme.colors.teal};
      transform: translateY(-2px) translateZ(10px);
      box-shadow: 0 0 8px rgba(100, 255, 218, 0.2);
      
      .low-performance-mode & {
        transform: translateY(-2px);
      }
    }
  }
`;

const StyledProjectFooter = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  z-index: 1;
  padding: 1rem 1.75rem 1.75rem;
  margin-top: auto;
  border-top: 1px dashed rgba(100, 255, 218, 0.2);
  
  .project-date {
    font-family: ${props => props.theme.fonts.mono};
    font-size: 12px;
    color: ${props => props.theme.colors.slate};
    text-shadow: 0 0 3px rgba(100, 255, 218, 0.3);
  }
`;

const StyledViewMore = styled.button`
  font-family: ${props => props.theme.fonts.mono};
  font-size: 13px;
  color: ${props => props.theme.colors.teal};
  background: rgba(10, 25, 47, 0.3);
  border: 1px solid ${props => props.theme.colors.teal};
  border-radius: 4px;
  padding: 7px 15px;
  cursor: pointer;
  transition: all 0.25s ease;
  opacity: 0;
  transform: translateY(10px);
  box-shadow: 0 0 10px rgba(100, 255, 218, 0.2);
  position: relative;
  overflow: hidden;
  text-shadow: 0 0 5px rgba(100, 255, 218, 0.3);
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(100, 255, 218, 0.2),
      transparent
    );
    transition: all 0.5s ease;
    
    .low-performance-mode & {
      display: none;
    }
  }
  
  &:hover {
    background-color: rgba(100, 255, 218, 0.15);
    transform: translateY(-2px) !important;
    box-shadow: 0 0 15px rgba(100, 255, 218, 0.3);
    
    &::before {
      left: 100%;
    }
  }
`;

const StyledProjectsStatus = styled.div`
  padding: 12px 20px;
  margin-top: 30px;
  font-family: ${props => props.theme.fonts.mono};
  font-size: 14px;
  color: ${props => props.theme.colors.slate};
  border: 1px solid ${props => props.theme.colors.teal};
  border-radius: 4px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: rgba(10, 25, 47, 0.5);
  box-shadow: 0 0 15px rgba(100, 255, 218, 0.2);
  backdrop-filter: blur(5px);
  transform-style: preserve-3d;
  transform: translateZ(10px);
  
  .low-performance-mode & {
    transform: none;
  }
  
  .status-text {
    display: flex;
    align-items: center;
    
    &::before {
      content: '';
      display: inline-block;
      width: 8px;
      height: 8px;
      margin-right: 8px;
      background-color: ${props => props.theme.colors.teal};
      border-radius: 50%;
      ${props => css`
        animation: ${blink} 2s infinite;
      `}
      box-shadow: 0 0 5px ${props => props.theme.colors.teal};
      
      .low-performance-mode & {
        animation: none;
      }
    }
  }
  
  .status-info {
    display: flex;
    align-items: center;
    gap: 15px;
    
    .timestamp {
      font-size: 12px;
      color: ${props => props.theme.colors.lightSlate};
    }
    
    .username {
      color: ${props => props.theme.colors.teal};
      position: relative;
      text-shadow: 0 0 5px rgba(100, 255, 218, 0.3);
      
      &::before {
        content: '@';
        opacity: 0.7;
      }
    }
  }
`;

// Close button for expanded card with enhanced styling
const CloseButton = styled.button`
  position: absolute;
  top: 20px;
  right: 20px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(10, 25, 47, 0.5);
  border: 1px solid ${props => props.theme.colors.teal};
  border-radius: 50%;
  color: ${props => props.theme.colors.lightSlate};
  cursor: pointer;
  z-index: 20;
  transition: all 0.2s ease;
  box-shadow: 0 0 10px rgba(100, 255, 218, 0.2);
  
  svg {
    width: 16px;
    height: 16px;
  }
  
  &:hover {
    background-color: rgba(100, 255, 218, 0.1);
    color: ${props => props.theme.colors.teal};
    transform: rotate(90deg);
    box-shadow: 0 0 15px rgba(100, 255, 218, 0.3);
  }
`;

// Components for expanded project details
const ExpandedDetails = styled.div`
  padding: 0 1.75rem 1.75rem;
  animation: fadeIn 0.3s ease;
  
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
`;

const ExpandedContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  margin-top: 20px;
  border-top: 1px dashed rgba(100, 255, 218, 0.3);
  padding-top: 20px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const DetailSection = styled.div`
  h4 {
    color: ${props => props.theme.colors.teal};
    font-family: ${props => props.theme.fonts.mono};
    font-size: 18px;
    margin-bottom: 15px;
    display: flex;
    align-items: center;
    text-shadow: 0 0 5px rgba(100, 255, 218, 0.3);
    transform: translateZ(5px);
    
    .low-performance-mode & {
      transform: none;
    }
    
    &::before {
      content: '> ';
      margin-right: 5px;
      ${props => css`
        animation: ${blink} 1s step-end infinite;
      `}
      
      .low-performance-mode & {
        animation: none;
      }
    }
    
    &::after {
      content: '';
      display: block;
      position: relative;
      width: 100%;
      height: 1px;
      margin-left: 15px;
      background: linear-gradient(to right, ${props => props.theme.colors.teal}, transparent);
      box-shadow: 0 0 10px rgba(100, 255, 218, 0.2);
    }
  }
`;

const FeaturesList = styled.ul`
  list-style-type: none;
  padding: 0;
  margin: 0 0 25px 0;
  
  li {
    position: relative;
    padding-left: 20px;
    margin-bottom: 10px;
    color: ${props => props.theme.colors.slate};
    font-family: ${props => props.theme.fonts.mono};
    transition: all 0.2s ease;
    transform: translateZ(3px);
    
    .low-performance-mode & {
      transform: none;
    }
    
    &:hover {
      color: ${props => props.theme.colors.lightSlate};
      transform: translateX(5px) translateZ(5px);
      
      .low-performance-mode & {
        transform: translateX(5px);
      }
      
      &::before {
        color: ${props => props.theme.colors.teal};
        text-shadow: 0 0 5px rgba(100, 255, 218, 0.5);
      }
    }
    
    &::before {
      content: '▹';
      position: absolute;
      left: 0;
      color: ${props => props.theme.colors.teal};
      transition: all 0.2s ease;
    }
  }
`;

const DetailActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 15px;
  margin-top: 20px;
`;

const ActionButton = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 15px;
  background-color: rgba(10, 25, 47, 0.3);
  color: ${props => props.theme.colors.teal};
  border: 1px solid ${props => props.theme.colors.teal};
  border-radius: 4px;
  font-family: ${props => props.theme.fonts.mono};
  font-size: 14px;
  text-decoration: none;
  transition: all 0.2s ease;
  box-shadow: 0 0 10px rgba(100, 255, 218, 0.1);
  cursor: pointer;
  transform-style: preserve-3d;
  transform: translateZ(5px);
  
  .low-performance-mode & {
    transform: none;
  }
  
  svg {
    width: 16px;
    height: 16px;
    transition: all 0.2s ease;
  }
  
  &:hover {
    background-color: rgba(100, 255, 218, 0.1);
    transform: translateY(-2px) translateZ(10px);
    box-shadow: 0 5px 10px rgba(2, 12, 27, 0.2), 0 0 15px rgba(100, 255, 218, 0.2);
    
    .low-performance-mode & {
      transform: translateY(-2px);
    }
    
    svg {
      transform: scale(1.1);
      filter: drop-shadow(0 0 3px rgba(100, 255, 218, 0.5));
    }
  }
`;

// Boot sequence text animation component
const BootSequenceText = styled.div`
  font-family: ${props => props.theme.fonts.mono};
  color: ${props => props.theme.colors.teal};
  font-size: 14px;
  line-height: 1.5;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 100;
  background-color: rgba(10, 25, 47, 0.9);
  padding: 30px;
  border-radius: 4px;
  border: 1px solid ${props => props.theme.colors.teal};
  width: 80%;
  max-width: 600px;
  text-align: left;
  white-space: pre-wrap;
  box-shadow: 0 0 30px rgba(100, 255, 218, 0.2);
  ${props => css`
    animation: ${flicker} 15s infinite;
  `}
  ${crtEffect}
  
  .low-performance-mode & {
    animation: none;
  }
  
  /* Terminal header */
  &::before {
    content: 'SYSTEM BOOT SEQUENCE';
    position: absolute;
    top: -30px;
    left: 0;
    width: 100%;
    padding: 5px 10px;
    background-color: ${props => props.theme.colors.teal};
    color: ${props => props.theme.colors.navy};
    font-weight: bold;
    text-align: center;
    border-radius: 4px 4px 0 0;
  }
  
  .boot-line {
    opacity: 0;

    &.visible {
      opacity: 1;
    }
  }

  /* Cursor blink effect */
  .cursor {
    display: inline-block;
    width: 10px;
    height: 16px;
    background-color: ${props => props.theme.colors.teal};
    margin-left: 4px;
    ${props => css`
      animation: ${blink} 1s step-end infinite;
    `}
    box-shadow: 0 0 5px rgba(100, 255, 218, 0.5);
    
    .low-performance-mode & {
      animation: none;
      box-shadow: none;
    }
  }
`;

// Enhanced Project Card Component with 3D and retro effects
const ProjectCard = React.memo(({ project, index, expandedId, setExpandedId, isGlitching, id }) => {
  const isExpanded = expandedId === project.id;
  const cardRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  
  // 3D tilt effect on mouse move (only if not expanded and not reduced motion)
  useEffect(() => {
    if (isExpanded || prefersReducedMotion || !cardRef.current) return;
    
    const card = cardRef.current;
    
    const handleMouseMove = (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = (y - centerY) / 20;
      const rotateY = (centerX - x) / 20;
      
      card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
    };
    
    const handleMouseLeave = () => {
      card.style.transform = 'rotateX(0) rotateY(0) translateZ(0)';
    };
    
    // Only add listeners if we're not in low performance mode
    if (!document.body.classList.contains('low-performance-mode')) {
      card.addEventListener('mousemove', handleMouseMove);
      card.addEventListener('mouseleave', handleMouseLeave);
    }
    
    return () => {
      card.removeEventListener('mousemove', handleMouseMove);
      card.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isExpanded, prefersReducedMotion]);
  
  const handleCardClick = (e) => {
    // Make sure we're not clicking on a link or button inside the card
    if (!e.target.closest('a') && !e.target.closest('button')) {
      setExpandedId(isExpanded ? null : project.id);
    }
  };
  
  const handleCloseClick = (e) => {
    e.stopPropagation();
    setExpandedId(null);
  };

  return (
    <StyledProjectCard 
      layoutId={`project-${project.id}`}
      initial={{ opacity: 0 }}
      animate={{ 
        opacity: 1,
        transition: { duration: 0.3, delay: index * 0.1 }
      }}
      exit={{ opacity: 0 }}
      transition={{ 
        type: 'spring', 
        stiffness: 200, 
        damping: 20 
      }}
      onClick={handleCardClick}
      isExpanded={isExpanded}
      className={isGlitching ? 'glitching' : ''}
      id={id}
      ref={cardRef}
    >
      {/* Active scanline */}
      <div className="scanline"></div>
      
      {isExpanded && (
        <CloseButton onClick={handleCloseClick} aria-label="Close details">
          <IconClose />
        </CloseButton>
      )}
      
      <StyledProjectInner>
        <StyledProjectImage style={isExpanded ? { height: '220px' } : {}}>
          <img 
            src={project.imageUrl} 
            alt={project.title} 
            className="project-image"
          />
          <div className="image-overlay"></div>
          <div className="category-tag">{project.category}</div>
        </StyledProjectImage>
        
        <StyledProjectHeader>
          <div className="project-top">
            <div className="folder">
              <IconFolder />
            </div>
            <div className="project-links">
              {project.github && (
                <a href={project.github} aria-label="GitHub Link" target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                  <IconGitHub />
                </a>
              )}
              {project.external && (
                <a href={project.external} aria-label="External Link" target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                  <IconExternal />
                </a>
              )}
            </div>
          </div>
          
          <h3 className="project-title">{project.title}</h3>
          <div className="project-description">
            <p>{isExpanded ? project.description : project.shortDescription}</p>
          </div>
        </StyledProjectHeader>
        
        {!isExpanded ? (
          <div style={{ marginTop: 'auto' }}>
            <StyledTechList>
              {project.tech.slice(0, 4).map((tech, i) => (
                <li key={i}>{tech}</li>
              ))}
              {project.tech.length > 4 && <li>+{project.tech.length - 4}</li>}
            </StyledTechList>
            
            <StyledProjectFooter>
              <div className="project-date">{project.date}</div>
              <StyledViewMore className="view-more">
                View Details
              </StyledViewMore>
            </StyledProjectFooter>
          </div>
        ) : (
          <ExpandedDetails>
            <ExpandedContent>
              <DetailSection>
                <h4>Technologies</h4>
                <StyledTechList style={{ marginBottom: '20px' }}>
                  {project.tech.map((tech, i) => (
                    <li key={i}>{tech}</li>
                  ))}
                </StyledTechList>
                
                <DetailActions>
                  {project.github && (
                    <ActionButton 
                      href={project.github} 
                      target="_blank" 
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <IconGitHub /> GitHub Repository
                    </ActionButton>
                  )}
                  
                  {project.external && (
                    <ActionButton 
                      href={project.external} 
                      target="_blank" 
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <IconExternal /> Live Demo
                    </ActionButton>
                  )}
                </DetailActions>
              </DetailSection>
              
              <DetailSection>
                <h4>Key Features</h4>
                <FeaturesList>
                  {project.keyFeatures ? (
                    project.keyFeatures.map((feature, i) => (
                      <li key={i}>{feature}</li>
                    ))
                  ) : (
                    <li>Feature information not available</li>
                  )}
                </FeaturesList>
              </DetailSection>
            </ExpandedContent>
          </ExpandedDetails>
        )}
      </StyledProjectInner>
    </StyledProjectCard>
  );
});

ProjectCard.displayName = 'ProjectCard';

// Boot sequence component
const BootSequence = ({ onComplete }) => {
  const [visibleLines, setVisibleLines] = useState(0);
  const bootLines = [
    'SYSTEM INITIALIZATION...',
    'LOADING CORE MODULES...',
    'INITIALIZING PROJECT DATABASE...',
    'SCANNING PROJECT ENTRIES...',
    'ESTABLISHING UI CONNECTIONS...',
    'VALIDATING PROJECT ASSETS...',
    'MOUNTING COMPONENT TREE...',
    'ESTABLISHING NETWORK PROTOCOLS...',
    'RENDERING INTERFACE...',
    'BOOT SEQUENCE COMPLETE.'
  ];

  useEffect(() => {
    if (visibleLines < bootLines.length) {
      const timer = setTimeout(() => {
        setVisibleLines(prev => prev + 1);
      }, 250);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        onComplete();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [visibleLines, bootLines.length, onComplete]);

  return (
    <BootSequenceText>
      {bootLines.map((line, index) => (
        <div 
          key={index} 
          className={`boot-line ${index < visibleLines ? 'visible' : ''}`}
        >
          {index < visibleLines && `> ${line}`}
          {index === visibleLines - 1 && <span className="cursor"></span>}
        </div>
      ))}
    </BootSequenceText>
  );
};

// Enhanced project data with image URLs
const projectsData = [
  {
    id: 9,
    title: "Vaultrail",
    shortDescription: "Payments ledger that never moves the same money twice.",
    description: "A payment and wallet ledger with transfers, holds, captures and refunds. A request sent twice moves money once, parallel requests cannot spend the same money, and PostgreSQL itself rejects a ledger that does not add up.",
    tech: ["Java 21", "Spring Boot", "PostgreSQL", "Redis", "JWT"],
    github: "https://github.com/itsanubhav009/vaultrail",
    external: "",
    date: "December 2026",
    category: "backend",
    imageUrl: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "250 parallel transfers on money for 100: exactly 100 succeed",
      "50 simultaneous copies of one request move money once",
      "Runs with pessimistic or optimistic locking, chosen by one setting",
      "96 unit and integration tests"
    ]
  },
  {
    id: 10,
    title: "Floodgate",
    shortDescription: "Distributed rate limiter and caching API gateway.",
    description: "A rate-limiting and caching gateway. Several instances share one set of limits through atomic Redis Lua scripts, and each route decides what happens if Redis fails.",
    tech: ["TypeScript", "Redis Lua", "Docker", "Prometheus", "k6"],
    github: "https://github.com/itsanubhav009/floodgate",
    external: "",
    date: "December 2026",
    category: "backend",
    imageUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "20,000 racing requests against a limit of 500: exactly 500 admitted",
      "11,000 requests/s with 6.4 ms p99 on three instances on one laptop",
      "Token bucket and two sliding window limiters",
      "Circuit breaker, shared cache and a Grafana dashboard"
    ]
  },
  {
    id: 11,
    title: "Countersign",
    shortDescription: "AI support agent and MCP server with human approval.",
    description: "A customer-support agent and its MCP server. Risky actions wait for a person, the server refuses to act without a quoted rule, and every call goes into a tamper-evident audit log.",
    tech: ["Python", "MCP", "LLM Evals", "Tool Calling"],
    github: "https://github.com/itsanubhav009/countersign",
    external: "",
    date: "December 2026",
    category: "ai",
    imageUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "Solved 16 of 20 unseen support tickets, up from 10 for the baseline",
      "No wrong refunds or cancellations, against 4 tickets for the baseline",
      "Refunds and cancellations above ₹2,000 need human approval",
      "40-case evaluation harness that runs on GitHub Actions"
    ]
  },
  {
    id: 12,
    title: "Tether",
    shortDescription: "Crash-resumable runtime for LLM agents.",
    description: "A durable execution runtime for LLM agents. Every step is committed to PostgreSQL, so when a worker dies another one continues the run without repeating the model calls already saved.",
    tech: ["TypeScript", "PostgreSQL", "Anthropic SDK", "Docker"],
    github: "https://github.com/boolean-works/tether",
    external: "",
    date: "December 2026",
    category: "ai",
    imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "60 of 60 runs finished through 68 random process kills",
      "240 of 240 webhook effects applied exactly once",
      "0.59 ms of overhead per agent step",
      "Stops a run that goes over its budget"
    ]
  },
  {
    id: 13,
    title: "Slipstream",
    shortDescription: "Real-time stream processor for vehicle telemetry.",
    description: "A stream processor for fleet telemetry. It computes windowed totals and detects anomalies, and stays correct when readings arrive late, twice or out of order.",
    tech: ["Go", "Kafka", "PostgreSQL", "Redis", "gRPC"],
    github: "https://github.com/boolean-works/slipstream",
    external: "",
    date: "December 2026",
    category: "backend",
    imageUrl: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "50,059 readings/s on a 4-vCPU machine with history indexing off",
      "1,384 windows identical to an uninterrupted run after a kill and restart",
      "Late readings are counted, never silently dropped",
      "Live state over gRPC and HTTP"
    ]
  },
  {
    id: 19,
    title: "CohortGate",
    shortDescription: "Seat reservations that never oversell a live class.",
    description: "A reservation service for live classes. A learner can hold a seat for two minutes, confirm it or release it, and simultaneous requests can never take more seats than exist.",
    tech: ["Java 21", "Spring Boot", "MySQL", "Kafka", "Redis"],
    github: "https://github.com/boolean-works/cohort-gate",
    external: "",
    date: "December 2026",
    category: "backend",
    imageUrl: "/projects/cohort-gate.jpg",
    keyFeatures: [
      "100 simultaneous requests for 10 seats: 10 accepted, 90 refused",
      "Row locks decide who gets the last seat",
      "Safe to retry a hold, confirmation or cancellation",
      "Seat events saved with the change, then sent to Kafka"
    ]
  },
  {
    id: 20,
    title: "Faultframe",
    shortDescription: "Steel fault classifier that flags cases for human review.",
    description: "A small PyTorch network sorts steel plate defects into seven classes. A dashboard shows which predictions a person should check first, next to similar training examples.",
    tech: ["Python", "PyTorch", "FastAPI", "Docker"],
    github: "https://github.com/itsanubhav009/faultframe",
    external: "",
    date: "December 2026",
    category: "ai",
    imageUrl: "/projects/faultframe.jpg",
    keyFeatures: [
      "0.764 macro F1, against 0.712 for logistic regression",
      "87.7% accuracy on the 62.5% of test cases it accepts",
      "Adjustable confidence cutoff for human review",
      "Shows three similar training examples per case"
    ]
  },
  {
    id: 14,
    title: "Meridian Fleet",
    shortDescription: "Ride booking for customers, drivers and dispatchers.",
    description: "A fleet booking and tracking platform with separate views for customers, drivers and dispatchers. The database guarantees that two drivers never hold the same ride. Demo accounts are on the sign-in page.",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Vitest"],
    github: "https://github.com/boolean-works/meridian-fleet",
    external: "https://meridian-fleet-eight.vercel.app",
    date: "August 2026",
    category: "web",
    imageUrl: "/projects/meridian-fleet.jpg",
    keyFeatures: [
      "Row locks and partial unique indexes prevent double assignment",
      "Role-based access for three kinds of user",
      "77 tests, including races against a real PostgreSQL",
      "Ride status tracked from request to completion"
    ]
  },
  {
    id: 21,
    title: "Capital Compass",
    shortDescription: "Financial news site with its own CMS.",
    description: "A financial news site, live as Smart Money Express, with its own admin panel. It is one Next.js and Payload CMS codebase, with server-side rendering and structured data for search engines.",
    tech: ["Next.js 15", "Payload CMS", "PostgreSQL", "Tailwind CSS"],
    github: "",
    external: "https://capital-compass-gamma.vercel.app",
    date: "Aug 2026 - Nov 2026",
    category: "web",
    imageUrl: "/projects/capital-compass.jpg",
    keyFeatures: [
      "4 content collections managed from one admin panel",
      "Sitemap generated automatically",
      "JSON-LD structured data for search",
      "Server-side rendered pages"
    ]
  },
  {
    id: 15,
    title: "Baton",
    shortDescription: "AI WhatsApp booking assistant for salons and clinics.",
    description: "A WhatsApp assistant that answers from the business's own price list, books real appointment times and hands difficult chats to a person.",
    tech: ["Next.js", "Claude API", "TypeScript", "Redis"],
    github: "https://github.com/boolean-works/baton-ai-whatsapp-assistant",
    external: "https://baton-ai-whatsapp-assistant.vercel.app",
    date: "December 2026",
    category: "ai",
    imageUrl: "/projects/baton.jpg",
    keyFeatures: [
      "Claude tool calling for prices, slots, bookings and hand-off",
      "Every answer shows the source it used",
      "Bookings are checked again against live availability",
      "Scripted fallback when the AI is unavailable"
    ]
  },
  {
    id: 16,
    title: "Formwire",
    shortDescription: "Visual enquiry-to-CRM workflow automation.",
    description: "A visual flow builder backed by a real executor, so a form submission reaches the CRM, WhatsApp, email and Slack.",
    tech: ["Next.js", "React Flow", "TypeScript", "Node.js"],
    github: "https://github.com/boolean-works/formwire-automation",
    external: "https://formwire-automation.vercel.app",
    date: "December 2026",
    category: "web",
    imageUrl: "/projects/formwire.jpg",
    keyFeatures: [
      "Drag-and-drop flows with test runs you can watch",
      "Retries with exponential backoff",
      "A form submitted twice runs once",
      "Run log showing each step and attempt"
    ]
  },
  {
    id: 23,
    title: "Fairlead",
    shortDescription: "MCP server that lets AI assistants book safely.",
    description: "A remote Model Context Protocol server for a sample clinic. Claude, Cursor or any MCP client can look up free appointments, and can book or cancel only with a key and a separate confirmation step.",
    tech: ["TypeScript", "MCP", "Next.js", "Redis"],
    github: "https://github.com/boolean-works/fairlead-mcp-server",
    external: "https://fairlead-mcp-server.vercel.app",
    date: "December 2026",
    category: "ai",
    imageUrl: "/projects/fairlead.jpg",
    keyFeatures: [
      "8 tools: 4 open to everyone, 4 that need a key",
      "Each booking is confirmed with a single-use code",
      "The slot is checked again before it is booked",
      "Browser playground that shows every message"
    ]
  },
  {
    id: 24,
    title: "Plumbline",
    shortDescription: "Test suites for AI assistants.",
    description: "Plays real customer conversations against a live AI assistant, checks each reply against what the business offers, and shows what a change would break before it ships.",
    tech: ["Next.js", "TypeScript", "Claude API", "Playwright"],
    github: "https://github.com/boolean-works/plumbline-ai-agent-testing",
    external: "https://plumbline-ai-agent-testing.vercel.app",
    date: "December 2026",
    category: "ai",
    imageUrl: "/projects/plumbline.jpg",
    keyFeatures: [
      "23 test cases for accuracy, booking, hand-off and safety",
      "Found six real problems in Baton, my own assistant",
      "Compares two runs case by case",
      "Release check for CI that fails below a chosen score"
    ]
  },
  {
    id: 25,
    title: "Lectern",
    shortDescription: "Answers from your documents, with the page cited.",
    description: "Upload PDFs and ask questions in plain English. Each answer shows the page it came from, and when the documents do not cover a question, it says so.",
    tech: ["Python", "FastAPI", "Next.js", "Claude API"],
    github: "https://github.com/boolean-works/lectern-document-assistant",
    external: "https://lectern-document-assistant.vercel.app",
    date: "December 2026",
    category: "ai",
    imageUrl: "/projects/lectern.jpg",
    keyFeatures: [
      "Each citation opens the exact page",
      "Says when the documents have no answer",
      "BM25 search written from scratch, with no vector database",
      "75 tests across the API and the web app"
    ]
  },
  {
    id: 26,
    title: "Wrenline",
    shortDescription: "AI voice receptionist for clinics.",
    description: "A voice receptionist you can talk to in the browser. It books from the clinic's diary, answers common questions and takes a message when it cannot help.",
    tech: ["Next.js", "TypeScript", "Claude API", "Web Speech API"],
    github: "https://github.com/boolean-works/wrenline-ai-receptionist",
    external: "https://wrenline-ai-receptionist.vercel.app",
    date: "December 2026",
    category: "ai",
    imageUrl: "/projects/wrenline.jpg",
    keyFeatures: [
      "Rechecks every slot on the server before booking",
      "Emergency phrases skip the AI and tell the caller to ring 999",
      "Declines clinical questions and offers a call back",
      "Call summary and transcript for staff"
    ]
  },
  {
    id: 27,
    title: "Gangway",
    shortDescription: "SaaS starter with teams, roles and billing.",
    description: "The groundwork a SaaS product needs before its first feature: accounts, organisations, invites, roles and per-seat billing.",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Stripe"],
    github: "https://github.com/boolean-works/gangway-saas-starter",
    external: "https://gangway-saas-starter.vercel.app",
    date: "December 2026",
    category: "web",
    imageUrl: "/projects/gangway.jpg",
    keyFeatures: [
      "Owner, admin and member roles checked on the server",
      "Per-seat billing driven by signed Stripe webhooks",
      "Each Stripe event is applied only once",
      "57 tests, including runs against a real PostgreSQL"
    ]
  },
  {
    id: 28,
    title: "Tradewren",
    shortDescription: "Home-services booking app for iOS, Android and web.",
    description: "A booking app for home-services companies, built from one Expo codebase, with upfront prices, live tracking and a staff mode for the crew. The live link opens the web build.",
    tech: ["Expo", "React Native", "TypeScript", "Stripe"],
    github: "https://github.com/boolean-works/tradewren-home-services-app",
    external: "https://tradewren-home-services-app.vercel.app",
    date: "December 2026",
    category: "mobile",
    imageUrl: "/projects/tradewren.jpg",
    keyFeatures: [
      "Upfront prices and two-hour arrival windows",
      "Live map tracking with an ETA",
      "Staff mode with the crew's daily job list",
      "Stripe checkout, with a test mode for the demo"
    ]
  },
  {
    id: 17,
    title: "Webhook Relay",
    shortDescription: "Durable webhook queue with retries and replay.",
    description: "Receives a webhook, saves it and acknowledges it at once, then delivers it from a separate worker until it lands or runs out of attempts.",
    tech: ["Next.js", "Node.js", "TypeScript", "PostgreSQL"],
    github: "https://github.com/itsanubhav009/ingest_url",
    external: "",
    date: "August 2026",
    category: "backend",
    imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "Acknowledges requests in about 40 ms",
      "6 attempts with exponential backoff and jitter",
      "HMAC-SHA256 signed deliveries",
      "Dashboard with a replay button"
    ]
  },
  {
    id: 18,
    title: "BhuMe Boundary Correction",
    shortDescription: "Aligns land-plot boundaries to satellite imagery.",
    description: "Corrects drifted land-plot outlines by matching each one to the field visible in satellite imagery, and flags plots where no confident fix exists.",
    tech: ["Python", "NumPy", "SciPy", "GeoJSON"],
    github: "https://github.com/itsanubhav009/bhume-boundary",
    external: "",
    date: "June 2026",
    category: "ai",
    imageUrl: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "Boundary IoU raised from 0.612 to 0.712 in one village",
      "Boundary IoU raised from 0.510 to 0.544 in a second village",
      "Sobel edge images with FFT cross-correlation",
      "Confidence score for every correction"
    ]
  },
  {
    id: 22,
    title: "VitalQueue",
    shortDescription: "Clinic appointments and patient queue management.",
    description: "A front-desk system for clinics that handles walk-in queues, appointments and doctor schedules, with urgent patients ranked ahead of routine ones.",
    tech: ["Next.js 14", "NestJS", "TypeORM", "MySQL"],
    github: "https://github.com/boolean-works/clinic-backend",
    external: "",
    date: "July 2025",
    category: "web",
    imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "Urgent and normal priority queues",
      "Appointment slot conflict detection",
      "Doctor status updates as patients move through",
      "JWT sign-in for clinic staff"
    ]
  },
  {
    id: 1,
    title: "SEO Analyzer",
    shortDescription: "Real-time SEO analysis tool with 6 key metrics.",
    description: "A comprehensive SEO tool that provides instant feedback on 6 key on-page metrics to help optimize content for search engines. The analyzer evaluates keyword usage, meta descriptions, heading structure, content quality, and more.",
    tech: ["React", "Node.js", "Express.js", "TextRazor API"],
    github: "https://github.com/boolean-works/seo_analyzer",
    external: "https://seo-analyzer-2b8f.vercel.app",
    date: "May 2025 - June 2025",
    category: "web",
    imageUrl: "https://images.unsplash.com/photo-1562577309-4932fdd64cd1?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "Real-time analysis of SEO metrics with actionable feedback",
      "Dynamic preview functionality to see changes in real-time",
      "Integration with TextRazor API for advanced content analysis",
      "Responsive design for desktop and mobile use"
    ]
  },
  {
    id: 2,
    title: "AI Agent Chatbot",
    shortDescription: "Context-aware chatbot with semantic search capabilities.",
    description: "A sophisticated AI chatbot system that maintains context across conversations and leverages two open-source models to generate more accurate and relevant responses. The system integrates a vector database for efficient semantic search across a large document collection.",
    tech: ["Python", "LangChain", "Hugging Face", "Vector Database"],
    github: "",
    external: "",
    date: "Jan 2025 - March 2025",
    category: "ai",
    imageUrl: "https://images.unsplash.com/photo-1488229297570-58520851e868?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "Context-aware conversation system that remembers previous interactions",
      "Dual model architecture for improved accuracy and response quality",
      "Vector database integration for semantic search across 1,200+ documents",
      "Optimized query processing for faster response times"
    ]
  },
  {
    id: 3,
    title: "DomainVault",
    shortDescription: "Mail server with custom domain control and spam reporting.",
    description: "A mail server written in C++ where users can register their own domains and control who may use them. It handles simultaneous connections through multi-threading and lets users report spam.",
        tech: ["C++", "SMTP", "POP3", "SQLite", "Multi-threading"],
    github: "https://github.com/itsanubhav009/mail-server-project",
    external: "",
    date: "July 2024 - Oct 2024",
    category: "backend",
    imageUrl: "https://images.unsplash.com/photo-1563986768609-322da13575f3?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "Custom domain email management with administrative controls",
      "Email with file attachments",
      "Multi-threaded architecture supporting 25+ simultaneous client sessions",
      "Spam reports tracked against each sender"
    ]
  },
  {
    id: 4,
    title: "IntelliRoute",
    shortDescription: "Spatial route-matching platform with interactive maps.",
    description: "A route-matching platform that uses complex spatial queries to connect users traveling on similar routes. The application features an interactive map interface and enables user discovery and communication based on route proximity.",
    tech: ["React.js", "Node.js", "PostGIS", "Supabase"],
    github: "",
    external: "",
    date: "Feb 2025 - April 2025",
    category: "web",
    imageUrl: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "Advanced spatial querying for optimized route matching",
      "Real-time user discovery based on route proximity",
      "Interactive map interface with route visualization",
      "Integrated private messaging system for connected users"
    ]
  },
  {
    id: 5,
    title: "MCP Server",
    shortDescription: "High-performance TCP chat server with auth system.",
    description: "A resilient TCP chat server built to handle high traffic and maintain low latency even under load. The system uses multi-threading with pthreads for efficient resource utilization and includes a secure authentication system.",
    tech: ["C++", "Socket Programming", "Pthreads", "Authentication"],
    github: "",
    external: "",
    date: "May 2025 - June 2025",
    category: "networking",
    imageUrl: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "High-performance architecture supporting 50+ concurrent clients",
      "Multi-threaded design using pthreads for optimized resource usage",
      "Secure authentication system with password encryption",
      "Optimized for sub-100ms latency even under high load"
    ]
  },
  {
    id: 6,
    title: "Data Visualization Dashboard",
    shortDescription: "Interactive dashboard with real-time metrics visualization.",
    description: "A responsive data visualization dashboard that integrates with multiple REST APIs to present complex data through intuitive, interactive charts. The dashboard helps users understand trends and patterns in real-time metrics.",
    tech: ["Next.js", "Chart.js", "Tailwind CSS", "REST APIs"],
    github: "",
    external: "",
    date: "July 2024 - Aug 2024",
    category: "web",
    imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "Real-time data fetching from multiple REST API endpoints",
      "Five different interactive chart types for comprehensive data visualization",
      "Responsive design that adapts to different screen sizes",
      "Customizable dashboard layout with user preferences"
    ]
  },
  {
    id: 7,
    title: "E-Vidhi: Legal Connect",
    shortDescription: "Secure lawyer-client platform with real-time chat.",
    description: "A secure platform connecting lawyers and clients, featuring real-time communication, document sharing, and case management. The system uses JWT for authentication and MongoDB for efficient data management.",
    tech: ["MERN Stack", "Socket.io", "JWT", "MongoDB"],
    github: "",
    external: "",
    date: "Nov 2023 - Dec 2023",
    category: "web",
    imageUrl: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "Lawyer-client matching system with expertise filtering",
      "Real-time chat functionality using Socket.io",
      "Secure document sharing with access controls",
      "Case management and scheduling system"
    ]
  },
  {
    id: 8,
    title: "Portfolio Website",
    shortDescription: "Interactive personal portfolio with retro aesthetics.",
    description: "A personal portfolio website featuring interactive elements, animated transitions, and a unique retro-futuristic design. The site showcases projects, skills, and experience in an engaging way.",
    tech: ["React", "Styled Components", "Framer Motion"],
    github: "https://github.com/itsanubhav009/anubhav_portfolio",
    external: "https://anubhav-portfolio-one.vercel.app",
    date: "June 2025 - July 2025",
    category: "web",
    imageUrl: "https://images.unsplash.com/photo-1502945015378-0e284ca1a5be?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    keyFeatures: [
      "Custom animations and transitions for engaging user experience",
      "Retro-futuristic design with CRT and terminal aesthetics",
      "Responsive layout that works across all devices",
      "Optimized performance for smooth interactions"
    ]
  }
];

// Main Projects component
const Projects = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [visibleProjects, setVisibleProjects] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isBooting, setIsBooting] = useState(true);
  const [isGlitching, setIsGlitching] = useState(false);
  const [lowPerformanceMode, setLowPerformanceMode] = useState(false);
  // Low threshold: the grid is taller than the screen, so 25% of it may never be visible
  const { ref, controls } = useScrollReveal(0.01);
  
  const username = "itsanubhav009";
  
  // Toggle performance mode
  const togglePerformanceMode = useCallback(() => {
    setLowPerformanceMode(prev => !prev);
    
    if (!lowPerformanceMode) {
      document.body.classList.add('low-performance-mode');
    } else {
      document.body.classList.remove('low-performance-mode');
    }
  }, [lowPerformanceMode]);
  
  // Filter projects by category
  const handleFilterClick = useCallback((category) => {
    setExpandedId(null); // Close any expanded project when changing category
    setActiveCategory(category);
  }, []);
  
  // Complete boot sequence
  const handleBootComplete = useCallback(() => {
    setIsBooting(false);
    setIsGlitching(true);
    
    // After glitching, show the content
    setTimeout(() => {
      setIsGlitching(false);
      setIsLoaded(true);
      setVisibleProjects(projectsData);
    }, 1000);
  }, []);
  
  // Filter projects when category changes
  useEffect(() => {
    if (activeCategory === 'all') {
      setVisibleProjects(projectsData);
    } else {
      setVisibleProjects(projectsData.filter(project => project.category === activeCategory));
    }
  }, [activeCategory]);
  
  // Get unique categories for filter buttons
  const categories = useMemo(() => {
    const categorySet = new Set(['all']);
    projectsData.forEach(project => categorySet.add(project.category));
    return Array.from(categorySet);
  }, []);
  
  // Scroll to expanded card
  useEffect(() => {
    if (expandedId) {
      const element = document.getElementById(`project-${expandedId}`);
      if (element) {
        // Smooth scroll to the expanded element with some offset
        const yOffset = -80; 
        const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
        
        window.scrollTo({
          top: y,
          behavior: 'smooth'
        });
      }
    }
  }, [expandedId]);
  
  return (
    <PageContainer>
      <CRTEffects />
      <StyledProjectsSection id="projects" className={isBooting || isGlitching ? 'loading' : ''}>
        {isBooting && <BootSequence onComplete={handleBootComplete} />}
        
        <RetroGlow />
        
        <GlitchContainer
          ref={ref}
          initial="hidden"
          animate={controls}
          variants={variants}
          className={isGlitching ? 'glitching' : ''}
          data-text="Projects"
        >
          <StyledProjectsHeader className={isGlitching ? 'glitching' : ''}>
            <h2 className="section-heading">Projects</h2>
          </StyledProjectsHeader>
          
          <StyledFilterControls>
            {categories.map((category, index) => (
              <StyledFilterButton 
                key={index}
                active={activeCategory === category}
                onClick={() => handleFilterClick(category)}
                aria-label={`Filter by ${category}`}
              >
                {category === 'all' ? 'ALL' : category.toUpperCase()}
              </StyledFilterButton>
            ))}
          </StyledFilterControls>
          
          <AnimatePresence mode="wait">
            {isLoaded ? (
              <StyledProjectsGrid layout>
                <AnimatePresence>
                  {visibleProjects.map((project, index) => (
                    <ProjectCard 
                      key={project.id}
                      project={project}
                      index={index}
                      expandedId={expandedId}
                      setExpandedId={setExpandedId}
                      isGlitching={isGlitching}
                      id={`project-${project.id}`}
                    />
                  ))}
                </AnimatePresence>
              </StyledProjectsGrid>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ 
                  textAlign: 'center', 
                  color: '#64ffda', 
                  fontFamily: 'monospace',
                  padding: '50px 0'
                }}
              >
                <div style={{ display: 'inline-block', position: 'relative' }}>
                  Loading projects...
                  <LoadingBar />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <StyledProjectsStatus>
            <div className="status-text">PROJECTS LOADED: {visibleProjects.length}</div>
            <div className="status-info">
              <span className="username">{username}</span>
              <span className="timestamp">{currentDateTime}</span>
            </div>
          </StyledProjectsStatus>
        </GlitchContainer>
      </StyledProjectsSection>
      
      {/* Performance mode toggle button */}
      <PerformanceModeToggle 
        onClick={togglePerformanceMode} 
        isActive={!lowPerformanceMode}
        aria-label={lowPerformanceMode ? "Enable high performance mode" : "Enable low performance mode"}
      >
        <IconPerformance />
      </PerformanceModeToggle>
    </PageContainer>
  );
};

export default Projects;