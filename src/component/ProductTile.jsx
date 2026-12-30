import { Link } from 'react-router-dom';
import { productPath, worldOf } from '@/lib/worlds';
import Fit from './Fit';
import { trackMouse } from './World';

// On hover the picture leans towards the mouse and three pieces jump up. They stay above the picture and below the words.
const BITS = [{ x: '-14%', y: '-46%', r: '-30deg', l: '16%' }, { x: '6%', y: '-78%', r: '40deg', l: '41%' }, { x: '18%', y: '-40%', r: '100deg', l: '66%' }];

const ProductTile = ({ product, path }) => {
    const w = worldOf(product.name);
    const [first, ...rest] = product.name.replace(/\s*\(.*\)/, '').split(' ');
    return (
        <Link onPointerMove={trackMouse} to={path || productPath(product.name)} className="tile group relative flex flex-col overflow-hidden rounded-[28px] aspect-[3/4] sm:aspect-[4/5]" style={{ background: w.bg, color: w.text }}>
            <div className="name relative z-30 p-4 pb-2 sm:p-6 sm:pb-3">
                <h3 className="display" style={{ color: w.title, fontSize: `clamp(1.4rem, ${first.length > 9 ? 2.2 : 2.6}vw, 2.5rem)` }}>{first}<br />{rest.join(' ')}</h3>
                <p className="mt-2 hidden sm:line-clamp-2 text-[1.02rem] leading-snug">{product.description}</p>
            </div>
            {w.bowl ? (
                <div className="relative flex-1 min-h-0 mx-2 mb-4 sm:mx-3 sm:mb-6">
                    <Fit src={w.bowl} align="end" className="bowl relative z-10" />
                    {w.pieces.length > 0 && BITS.map((b, i) => (
                        <img key={i} src={w.pieces[i % w.pieces.length]} alt="" loading="lazy" className="bit absolute bottom-[22%] w-[18%] z-20" style={{ left: b.l, '--x': b.x, '--y': b.y, '--r': b.r, transitionDelay: `${i * 40}ms` }} />
                    ))}
                </div>
            ) : (
                <div className="relative flex-1 min-h-0 mt-2 overflow-hidden rounded-t-[28px]"><img src={product.image} alt="" loading="lazy" className="photo absolute inset-0 h-full w-full object-cover" /></div>
            )}
        </Link>
    );
};

export default ProductTile;
