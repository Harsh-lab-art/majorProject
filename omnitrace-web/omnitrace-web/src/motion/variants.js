export const EASE_OUT = [0.25, 0.46, 0.45, 0.94]
export const EASE_SPRING = [0.34, 1.56, 0.64, 1]

export const pageVariants = {
  hidden:  { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0,  transition: { duration: 0.28, ease: EASE_OUT } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.18, ease: EASE_OUT } },
}

export const listContainerVariants = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
}

export const listItemVariants = {
  hidden:  { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0,  transition: { duration: 0.25, ease: EASE_OUT } },
}

export const cardVariants = {
  hidden:  { opacity: 0, scale: 0.97 },
  visible: { opacity: 1, scale: 1,   transition: { duration: 0.25, ease: EASE_OUT } },
}

export const overlayVariants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit:    { opacity: 0, transition: { duration: 0.15 } },
}

export const modalVariants = {
  hidden:  { opacity: 0, scale: 0.94, y: 12 },
  visible: { opacity: 1, scale: 1,    y: 0,  transition: { duration: 0.25, ease: EASE_OUT } },
  exit:    { opacity: 0, scale: 0.96, y: 8,  transition: { duration: 0.18, ease: EASE_OUT } },
}
