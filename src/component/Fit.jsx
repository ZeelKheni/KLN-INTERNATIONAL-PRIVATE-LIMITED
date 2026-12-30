// A picture as large as its box allows, whole, whatever the shape of the box. `photo` pictures become a rounded frame.
export const BOWL = 1.684; // width divided by height of the bowl pictures

const Fit = ({ src, alt = '', photo = false, align = 'center', className = '', ...props }) => {
    const ratio = photo ? 1.5 : BOWL;
    return (
        <div className={`relative w-full h-full grid justify-items-center ${align === 'end' ? 'items-end' : 'items-center'}`} style={{ containerType: 'size' }}>
            <img src={src} alt={alt} loading="lazy" className={`max-w-none ${photo ? 'object-cover rounded-[clamp(24px,4vw,56px)] shadow-2xl' : ''} ${className}`} style={{ width: `min(100cqw, ${ratio * 100}cqh)`, aspectRatio: ratio }} {...props} />
        </div>
    );
};

export default Fit;
