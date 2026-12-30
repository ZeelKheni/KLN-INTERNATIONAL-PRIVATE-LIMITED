import { useEffect, useRef, useState } from 'react';
import { nameSize } from './World';

// The first screen of the home page and of each product. Every part has its own place:
// the giant word on top, the picture in the middle, the words left and right of it.
// On narrow screens the words stand below the picture. `foot` is their measured height.
export const useFoot = () => {
    const ref = useRef(null);
    const [foot, setFoot] = useState(300);
    useEffect(() => {
        const ro = new ResizeObserver(([e]) => setFoot(e.target.offsetHeight));
        ro.observe(ref.current);
        return () => ro.disconnect();
    }, []);
    return [ref, foot];
};

export const stageVars = (word, foot) => ({ '--f': nameSize(word), '--foot': `${foot}px` });
