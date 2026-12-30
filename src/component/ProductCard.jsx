import { Link } from 'react-router-dom';

const ProductCard = ({ product, pathname }) => (
    <Link to={`/${pathname}/${product.name.replace(/\s+/g, '+')}`} className="group flex flex-col bg-white rounded-[28px] overflow-hidden h-full aspect-[3/4] sm:aspect-[4/5]">
        <div className="flex-1 min-h-0 overflow-hidden"><img src={product.image} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" /></div>
        <div className="p-5">
            <h3 className="display !leading-[1.05] text-xl sm:text-2xl text-[#0b5f91]">{product.name}</h3>
            <p className="mt-1 line-clamp-2">{product.description}</p>
        </div>
    </Link>
);

export default ProductCard;
