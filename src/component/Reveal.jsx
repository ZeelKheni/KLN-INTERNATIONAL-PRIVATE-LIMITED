import { motion } from 'framer-motion';

export const Reveal = ({ children, delay = 0, className = '', y = 46 }) => (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}>
        {children}
    </motion.div>
);

// A headline whose words rise one after the other
export const Headline = ({ children, as = 'h2', className = '', colour }) => {
    const Tag = motion[as];
    return (
        <Tag className={`display ${className}`} style={{ color: colour }} aria-label={children} initial="down" whileInView="up" viewport={{ once: true, margin: '-40px' }} transition={{ staggerChildren: 0.07 }}>
            {children.split(' ').map((w, i) => (
                <span key={i} aria-hidden="true" className="inline-block overflow-hidden align-bottom" style={{ padding: '.08em .24em .1em 0', marginBottom: '-.06em' }}>
                    <motion.span className="inline-block" variants={{ down: { y: '125%', rotate: 6 }, up: { y: 0, rotate: 0 } }} transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}>{w}</motion.span>
                </span>
            ))}
        </Tag>
    );
};
