import * as THREE from 'three';

// The look of the film: worn paint with rust (physically based), wet ground with real reflections, soft sun shadows,
// contact shade, sun shafts in the haze, bloom, motion blur and the final colour grade.

// ---- soft shadows: sharp where things touch, softer with distance
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow(', /* glsl */`
float softSun( sampler2D m, vec3 c ) {
    float a = 6.2831 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ), z = 0., n = 0.;
    for ( int i = 0; i < 8; i ++ ) { float r = sqrt( ( float( i ) + .5 ) / 8. ), t = a + float( i ) * 2.39996; float d = unpackRGBAToDepth( texture2D( m, c.xy + vec2( cos( t ), sin( t ) ) * r * .0042 ) ); if ( d < c.z ) { z += d; n ++; } }
    if ( n < .5 ) return 1.;
    float w = clamp( ( c.z - z / n ) * .034, .00016, .0042 ), s = 0.;
    for ( int i = 0; i < 16; i ++ ) { float r = sqrt( ( float( i ) + .5 ) / 16. ), t = a + float( i ) * 2.39996; s += step( c.z, unpackRGBAToDepth( texture2D( m, c.xy + vec2( cos( t ), sin( t ) ) * r * w ) ) ); }
    return s / 16.;
}
float getShadow(`).replace('#if defined( SHADOWMAP_TYPE_PCF )', 'shadow = softSun( shadowMap, shadowCoord.xyz );\n#if 0\n#elif defined( SHADOWMAP_TYPE_PCF )');

// ---- steel that has been at sea: scratches, dents, rust at the edges and near the floor, dirt from the rain
export const wornSteel = (mat, detail, { rust = 1, dirt = 1, bump = 1, scale = 0.42 } = {}) => {
    mat.onBeforeCompile = (s) => {
        s.uniforms.tDetail = { value: detail };
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying vec3 vON; varying float vSeed;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position; vON = normal; vSeed = 0.;\n#ifdef USE_INSTANCING\nvSeed = fract( dot( instanceMatrix[3].xyz, vec3( .137, .371, .093 ) ) ) * 7.;\n#endif');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
            uniform sampler2D tDetail; varying vec3 vOP; varying vec3 vON; varying float vSeed; vec3 wD; float wR; float wH;`)
            .replace('#include <map_fragment>', `#include <map_fragment>
            { vec3 q = abs( vON ); vec2 u = ( q.x > q.y && q.x > q.z ) ? vOP.zy : ( q.y > q.z ? vOP.xz : vOP.xy ); u = u * ${scale.toFixed(3)} + vSeed * vec2( .37, .61 );
              wD = texture2D( tDetail, u ).rgb; vec3 big = texture2D( tDetail, u * .23 + .31 ).rgb; vec3 tiny = texture2D( tDetail, u * 3.7 ).rgb; wH = wD.r * .75 + tiny.r * .18;
              float low = smoothstep( .75, .0, vOP.y ) * .11 + smoothstep( 2.3, 2.6, vOP.y ) * .06;
              float g = wD.g * .55 + big.g * .3 + tiny.g * .15; wR = smoothstep( ${(0.76 - rust * 0.1).toFixed(3)}, ${(0.795 - rust * 0.1).toFixed(3)}, g + low );
              float halo = smoothstep( ${(0.69 - rust * 0.1).toFixed(3)}, ${(0.77 - rust * 0.1).toFixed(3)}, g + low ); float streak = smoothstep( .52, .80, wD.b * .7 + big.b * .3 );
              diffuseColor.rgb *= mix( 1., .80 + .4 * big.g, .7 );
              diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( .60, .50, .42 ), ( streak * .42 + smoothstep( .9, .1, vOP.y ) * .22 ) * ${dirt.toFixed(2)} );
              diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( .74, .47, .30 ), halo * .7 );
              diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .115, .038, .014 ), vec3( .30, .115, .036 ), tiny.g ), wR ); }`)
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp( mix( roughnessFactor * ( .72 + .62 * wD.b ), .93, wR ), .08, 1. );')
            .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix( metalnessFactor, .12, wR );')
            .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
            { vec3 sx = dFdx( - vViewPosition ), sy = dFdy( - vViewPosition ); float h = wH - wR * .22; vec3 r1 = cross( sy, normal ), r2 = cross( normal, sx ); float dt = dot( sx, r1 ) * ( gl_FrontFacing ? 1. : -1. );
              float far = exp( - length( vViewPosition ) * .035 ); vec3 gr = sign( dt ) * ( dFdx( h ) * r1 + dFdy( h ) * r2 ) * ${(0.012 * bump).toFixed(4)} * far; normal = normalize( abs( dt ) * normal - gr ); }`);
    };
    mat.customProgramCacheKey = () => `steel${rust}${dirt}${bump}${scale}`;
    return mat;
};

// ---- wet concrete: puddles that mirror the port, damp and dry places
export const wetGround = (mat, detail, mirror) => {
    mat.onBeforeCompile = (s) => {
        s.uniforms.tDetail = { value: detail }; s.uniforms.tMirror = { value: mirror.texture }; s.uniforms.uMirror = mirror.matrix; s.uniforms.uTime = mirror.time;
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = ( modelMatrix * vec4( position, 1. ) ).xyz;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tDetail, tMirror; uniform mat4 uMirror; uniform float uTime; varying vec3 vWP; float wet; float damp;')
            .replace('#include <map_fragment>', `#include <map_fragment>
            { vec2 p = vWP.xz; float a = texture2D( tDetail, p * .021 + .13 ).g, b = texture2D( tDetail, p * .11 ).g, c = texture2D( tDetail, p * .5 ).g; float h = a * .62 + b * .28 + c * .10 + dot( sampledDiffuseColor.rgb, vec3( -.10 ) );
              wet = smoothstep( .505, .535, h ); damp = smoothstep( .40, .52, h );
              diffuseColor.rgb *= mix( 1.08, .50, damp ); diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( .55, .56, .60 ), wet ); diffuseColor.rgb *= .75 + .5 * b; }`)
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix( mix( .92, .42, damp ), .06, wet );')
            .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize( mix( normal, nonPerturbedNormal, wet * .97 + damp * .3 * ( 1. - wet ) ) );')
            .replace('#include <opaque_fragment>', `
            { vec3 V = normalize( cameraPosition - vWP ); float f = .025 + .975 * pow( 1. - clamp( V.y, 0., 1. ), 5. ); vec4 m = uMirror * vec4( vWP, 1. ); vec2 u = m.xy / m.w;
              vec2 rip = ( texture2D( tDetail, vWP.xz * .9 + uTime * .02 ).rg - .5 ) * .006; vec3 wn = ( vec4( normal, 0. ) * viewMatrix ).xyz; vec2 rough = wn.xz * .10;
              vec3 clear = textureLod( tMirror, u + rip, .6 ).rgb; vec3 soft = ( textureLod( tMirror, u + rough, 3.4 ).rgb + textureLod( tMirror, u + rough + vec2( 0., .025 ), 4.2 ).rgb + textureLod( tMirror, u + rough - vec2( 0., .025 ), 4.2 ).rgb ) / 3.;
              outgoingLight = mix( outgoingLight, clear, wet * clamp( f * 1.5 + .05, 0., .96 ) ); outgoingLight += soft * f * damp * ( 1. - wet ) * .55; }
            #include <opaque_fragment>`);
    };
    return mat;
};

const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0., 1. ); }';
const NOISE = /* glsl */`
float h31( vec3 p ) { p = fract( p * .1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }
float n3( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( mix( h31( i ), h31( i + vec3( 1, 0, 0 ) ), f.x ), mix( h31( i + vec3( 0, 1, 0 ) ), h31( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( h31( i + vec3( 0, 0, 1 ) ), h31( i + vec3( 1, 0, 1 ) ), f.x ), mix( h31( i + vec3( 0, 1, 1 ) ), h31( i + vec3( 1 ) ), f.x ), f.y ), f.z ); }`;
const WORLD = 'uniform sampler2D tDepth; uniform mat4 uInv; vec3 world( vec2 u, float d ) { vec4 p = uInv * vec4( vec3( u, d ) * 2. - 1., 1. ); return p.xyz / p.w; }';

export const createLook = (renderer, scene, camera, sun, { width, height }) => {
    const half = THREE.HalfFloatType, w2 = Math.ceil(width / 2), h2 = Math.ceil(height / 2);
    const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: half, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
    const main = rt(width, height, { samples: 4, depthBuffer: true }); main.depthTexture = new THREE.DepthTexture(width, height, THREE.FloatType);
    const mirrorRT = rt(w2, h2, { depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const mirror = { texture: mirrorRT.texture, matrix: { value: new THREE.Matrix4() }, time: { value: 0 } };
    const ao = rt(w2, h2), aoB = rt(w2, h2), fog = rt(w2, h2), fogB = rt(w2, h2), lit = rt(width, height);
    const pyramid = Array.from({ length: 6 }, (_, i) => [rt(Math.max(4, width >> (i + 1)), Math.max(4, height >> (i + 1))), rt(Math.max(4, width >> (i + 1)), Math.max(4, height >> (i + 1)))]);
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; const flat = new THREE.Scene(); flat.add(quad); const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const pass = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: `varying vec2 vUv;\n${frag}`, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
    const draw = (mat, target) => { quad.material = mat; renderer.setRenderTarget(target); renderer.render(flat, ortho); };
    const inv = { value: new THREE.Matrix4() }, vp = { value: new THREE.Matrix4() }, was = { value: new THREE.Matrix4() }, eye = { value: new THREE.Vector3() }, depth = { value: main.depthTexture }, time = { value: 0 };
    const texel = { value: new THREE.Vector2(1 / w2, 1 / h2) };

    const aoMat = pass(`${WORLD} uniform mat4 uVP; uniform vec3 uEye; uniform vec2 uTexel;
        void main() { float d = texture2D( tDepth, vUv ).r; if ( d > .99999 ) { gl_FragColor = vec4( 1. ); return; } vec3 p = world( vUv, d );
          vec3 px = world( vUv + vec2( uTexel.x, 0. ), texture2D( tDepth, vUv + vec2( uTexel.x, 0. ) ).r ) - p, mx = p - world( vUv - vec2( uTexel.x, 0. ), texture2D( tDepth, vUv - vec2( uTexel.x, 0. ) ).r );
          vec3 py = world( vUv + vec2( 0., uTexel.y ), texture2D( tDepth, vUv + vec2( 0., uTexel.y ) ).r ) - p, my = p - world( vUv - vec2( 0., uTexel.y ), texture2D( tDepth, vUv - vec2( 0., uTexel.y ) ).r );
          vec3 n = normalize( cross( dot( px, px ) < dot( mx, mx ) ? px : mx, dot( py, py ) < dot( my, my ) ? py : my ) ); float a = 6.2831 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ), o = 0.; vec3 t = normalize( cross( n, abs( n.y ) < .9 ? vec3( 0, 1, 0 ) : vec3( 1, 0, 0 ) ) ), b = cross( n, t );
          for ( int i = 0; i < 20; i ++ ) { float k = ( float( i ) + .5 ) / 20., r = mix( .06, 1.5, k * k ), z = 1. - k * .85, q = sqrt( 1. - z * z ), f = a + float( i ) * 2.39996; vec3 s = p + n * .02 + ( t * cos( f ) * q + b * sin( f ) * q + n * z ) * r; vec4 c = uVP * vec4( s, 1. ); vec2 u = c.xy / c.w * .5 + .5; vec3 h = world( u, texture2D( tDepth, u ).r ); float e = distance( uEye, s ) - distance( uEye, h ); o += step( .015, e ) * smoothstep( 2.4, .3, e ); }
          gl_FragColor = vec4( vec3( pow( 1. - o / 20., 1.35 ) ), 1. ); }`, { tDepth: depth, uInv: inv, uVP: vp, uEye: eye, uTexel: texel });
    const blur = pass(`uniform sampler2D tMap, tDepth; uniform vec2 uDir; uniform float uNear, uFar; float lin( float d ) { return uNear * uFar / ( uFar - d * ( uFar - uNear ) ); }
        void main() { float c = lin( texture2D( tDepth, vUv ).r ), w = 0.; vec4 s = vec4( 0. ); for ( int i = -4; i <= 4; i ++ ) { vec2 u = vUv + uDir * float( i ); float k = exp( - float( i * i ) * .09 ) * exp( - abs( lin( texture2D( tDepth, u ).r ) - c ) / ( .06 * c + .02 ) ); s += texture2D( tMap, u ) * k; w += k; } gl_FragColor = s / max( w, 1e-4 ); }`, { tMap: { value: null }, tDepth: depth, uDir: { value: new THREE.Vector2() }, uNear: { value: camera.near }, uFar: { value: camera.far } });

    // haze with sun shafts, dust from the fall and the glow that comes out of the open container
    const air = { uDust: { value: 0 }, uDustAge: { value: 0 }, uLamp: { value: 0 }, uOpen: { value: 0 }, uBox: { value: new THREE.Matrix4() } };
    const fogMat = pass(`#include <packing>
        ${WORLD} ${NOISE} uniform sampler2D tShadow; uniform mat4 uShadow; uniform vec3 uEye, uSun, uSunC, uSky; uniform float uTime, uDust, uDustAge, uLamp, uOpen; uniform mat4 uBox;
        void main() { float d = texture2D( tDepth, vUv ).r; vec3 e = world( vUv, d ), v = e - uEye; float L = min( length( v ), 95. ); v = normalize( v );
          float j = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ), mu = dot( v, uSun ), g = .72, ph = min( ( 1. - g * g ) / pow( 1. + g * g - 2. * g * mu, 1.5 ) * .5 + .2, 1.25 ); vec3 acc = vec3( 0. ); float T = 1., prev = 0.;
          for ( int i = 0; i < 44; i ++ ) { float k = ( float( i ) + j ) / 44., s = L * k * mix( k, 1., .35 ), st = s - prev; prev = s; vec3 p = uEye + v * s; if ( p.y < -.05 ) break;
            float n = n3( p * vec3( .16, .34, .16 ) + vec3( uTime * .22, 0., uTime * .1 ) ) * .65 + n3( p * vec3( .5, .9, .5 ) + vec3( uTime * .4, uTime * .1, 0. ) ) * .35;
            float dens = ( .0013 + .0075 * exp( - max( p.y, 0. ) * .24 ) ) * ( .35 + 1.5 * n * n * 1.6 );
            vec3 q = vec3( abs( p.x ) - 1.22, 0., abs( p.z ) - 6.09 ); float out1 = length( max( q, 0. ) ), front = .3 + uDustAge * 3.0; float cloud = uDust * exp( - pow( ( out1 - front ) / ( .55 + uDustAge * 1.3 ), 2. ) ) * exp( - p.y / ( .35 + uDustAge * .85 ) ); if ( cloud > .004 ) cloud *= smoothstep( .28, .78, n3( p * 1.5 - vec3( 0., uDustAge * .7, 0. ) ) * .6 + n3( p * 3.9 + 7. ) * .4 ); dens += cloud;
            vec4 c = uShadow * vec4( p, 1. ); float sh = 1.; if ( c.x > 0. && c.x < 1. && c.y > 0. && c.y < 1. && c.z < 1. ) sh = step( c.z - .0008, unpackRGBAToDepth( texture2D( tShadow, c.xy ) ) );
            vec3 li = uSunC * ph * sh + uSky * ( .8 + .3 * clamp( p.y * .1, 0., 1. ) );
            if ( uLamp > 0. ) { vec3 b = ( uBox * vec4( p, 1. ) ).xyz - vec3( 0., 1.9, 5.0 ); if ( b.z > 0. ) { float kk = 1.09 / max( b.z, .01 ); vec2 a = b.xy * kk; float vis = smoothstep( 1.12, .9, abs( a.x ) / max( uOpen, .02 ) ) * smoothstep( .75, .5, a.y ) * smoothstep( -1.85, -1.6, a.y ); li += vec3( 1., .70, .40 ) * uLamp * vis / ( .5 + dot( b, b ) * .55 ); } }
            float x = exp( - dens * st ); acc += T * li * ( 1. - x ) * mix( vec3( 1. ), vec3( 1., .90, .78 ), clamp( cloud * 4., 0., 1. ) ); T *= x; if ( T < .01 ) break; }
          gl_FragColor = vec4( acc, T ); }`, { tDepth: depth, uInv: inv, uEye: eye, tShadow: { value: null }, uShadow: { value: sun.shadow.matrix }, uSun: { value: new THREE.Vector3() }, uSunC: { value: new THREE.Color(4.4, 2.7, 1.35) }, uSky: { value: new THREE.Color(0.17, 0.25, 0.36) }, uTime: time, ...air });

    const join = pass(`uniform sampler2D tMain, tAO, tFog, tDepth; uniform vec2 uTexel; uniform float uNear, uFar; float lin( float d ) { return uNear * uFar / ( uFar - d * ( uFar - uNear ) ); }
        void main() { vec4 c = texture2D( tMain, vUv ); float z = lin( texture2D( tDepth, vUv ).r ), w = 0., o = 0.; vec4 f = vec4( 0. ); for ( int i = 0; i < 4; i ++ ) { vec2 u = vUv + ( vec2( float( i & 1 ), float( i >> 1 ) ) - .5 ) * uTexel; float k = 1. / ( .02 + abs( lin( texture2D( tDepth, u ).r ) - z ) / z ); f += texture2D( tFog, u ) * k; o += texture2D( tAO, u ).r * k; w += k; } f /= w; o /= w;
          float l = dot( c.rgb, vec3( .3, .6, .1 ) ); c.rgb *= mix( mix( vec3( .10, .085, .08 ), vec3( 1. ), o ), vec3( 1. ), smoothstep( .8, 3.5, l ) * .6 ); gl_FragColor = vec4( c.rgb * f.a + f.rgb, c.a ); }`, { tMain: { value: main.texture }, tAO: { value: ao.texture }, tFog: { value: fog.texture }, tDepth: depth, uTexel: texel, uNear: { value: camera.near }, uFar: { value: camera.far } });
    const down = pass('uniform sampler2D tMap; uniform vec2 uPx; uniform float uFirst; void main() { vec3 s = vec3( 0. ); float w = 0.; for ( int x = -1; x <= 1; x ++ ) for ( int y = -1; y <= 1; y ++ ) { vec3 c = min( texture2D( tMap, vUv + vec2( x, y ) * uPx ).rgb, vec3( 40. ) ); float k = uFirst > .5 ? 1. / ( 1. + max( c.r, max( c.g, c.b ) ) ) : 1.; s += c * k; w += k; } gl_FragColor = vec4( s / w, 1. ); }', { tMap: { value: null }, uPx: { value: new THREE.Vector2() }, uFirst: { value: 0 } });
    const up = pass('uniform sampler2D tMap, tLow; uniform vec2 uPx; void main() { vec3 s = vec3( 0. ); for ( int x = -1; x <= 1; x ++ ) for ( int y = -1; y <= 1; y ++ ) s += texture2D( tLow, vUv + vec2( x, y ) * uPx ).rgb * ( 2. - abs( float( x ) ) ) * ( 2. - abs( float( y ) ) ); gl_FragColor = vec4( mix( texture2D( tMap, vUv ).rgb, s / 16., .62 ), 1. ); }', { tMap: { value: null }, tLow: { value: null }, uPx: { value: new THREE.Vector2() } });

    const grade = pass(`uniform sampler2D tMap, tBloom; ${WORLD} uniform mat4 uWas; uniform vec3 uDoor; uniform float uAspect, uTime, uFlash; ${NOISE}
        vec3 aces( vec3 c ) { c = mat3( .59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777 ) * c; vec3 a = c * ( c + .0245786 ) - .000090537, b = c * ( .983729 * c + .4329510 ) + .238081; return clamp( mat3( 1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602 ) * ( a / b ), 0., 1. ); }
        void main() { float d = texture2D( tDepth, vUv ).r; vec4 q = uWas * vec4( world( vUv, d ), 1. ); vec2 mv = clamp( ( vUv - ( q.xy / q.w * .5 + .5 ) ) * .75, -.02, .02 ); vec2 c0 = vUv - .5; float ca = dot( c0, c0 ) * .0022;
          vec3 c = vec3( 0. ); for ( int i = 0; i < 7; i ++ ) { vec2 u = vUv + mv * ( float( i ) / 6. - .5 ); c += vec3( texture2D( tMap, u + c0 * ca ).r, texture2D( tMap, u ).g, texture2D( tMap, u - c0 * ca ).b ); } c /= 7.; float a = texture2D( tMap, vUv ).a;
          c = mix( c, texture2D( tBloom, vUv ).rgb, .115 );
          c *= 1. - smoothstep( .25, 1.05, length( c0 * vec2( mix( 1., uAspect, .35 ), 1. ) ) * 1.15 ) * .62; c = aces( c * .98 );
          float l = dot( c, vec3( .2126, .7152, .0722 ) ); c = mix( vec3( l ), c, 1.2 ); c = mix( c * vec3( .86, 1.0, 1.10 ), c, smoothstep( .0, .42, l ) ); c = mix( c, c * vec3( 1.07, 1.0, .90 ), smoothstep( .35, .95, l ) ); c = mix( c, c * c * ( 3. - 2. * c ), .62 ); c = max( c - .006, 0. );
          c = clamp( c, 0., 1. ); c = mix( c * 12.92, 1.055 * pow( max( c, 1e-5 ), vec3( 1. / 2.4 ) ) - .055, step( .0031308, c ) ); c += ( h31( vec3( gl_FragCoord.xy, uTime * 60. ) ) - .5 ) / 160.;
          gl_FragColor = vec4( mix( uDoor, c, smoothstep( .0, .9, a ) ), 1. ); }`, { tMap: { value: lit.texture }, tBloom: { value: pyramid[0][1].texture }, tDepth: depth, uInv: inv, uWas: was, uDoor: { value: new THREE.Vector3(0x6b / 255, 0x15 / 255, 0x32 / 255) }, uAspect: { value: width / height }, uTime: time });

    const under = new THREE.PerspectiveCamera(); const hide = []; let first = true;
    const render = (t) => {
        time.value = t; mirror.time.value = t; renderer.toneMapping = THREE.NoToneMapping; camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
        // the port seen in the puddles
        under.copy(camera); under.matrixAutoUpdate = false; under.matrixWorldAutoUpdate = false; under.matrixWorld.copy(new THREE.Matrix4().makeScale(1, -1, 1)).multiply(camera.matrixWorld).multiply(new THREE.Matrix4().makeScale(1, -1, 1));
        under.matrixWorldInverse.copy(under.matrixWorld).invert(); under.projectionMatrix.copy(camera.projectionMatrix); under.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
        mirror.matrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(under.projectionMatrix).multiply(under.matrixWorldInverse);
        const shown = hide.map((m) => m.visible); hide.forEach((m) => { m.visible = false; }); const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.02); renderer.clippingPlanes = [floor];
        renderer.setRenderTarget(mirrorRT); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(scene, under); renderer.clippingPlanes = []; hide.forEach((m, i) => { m.visible = shown[i]; });
        renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(main); renderer.clear(); renderer.render(scene, camera); renderer.shadowMap.autoUpdate = true;
        vp.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); inv.value.copy(vp.value).invert(); eye.value.setFromMatrixPosition(camera.matrixWorld); if (first) was.value.copy(vp.value);
        fogMat.uniforms.tShadow.value = sun.shadow.map.texture; fogMat.uniforms.uShadow.value = sun.shadow.matrix; fogMat.uniforms.uSun.value.copy(sun.position).sub(sun.target.position).normalize();
        draw(aoMat, ao); const smooth = (a, b, k = 1) => { blur.uniforms.tMap.value = a.texture; blur.uniforms.uDir.value.set(k / w2, 0); draw(blur, b); blur.uniforms.tMap.value = b.texture; blur.uniforms.uDir.value.set(0, k / h2); draw(blur, a); };
        smooth(ao, aoB); draw(fogMat, fog); smooth(fog, fogB); draw(join, lit);
        let src = lit; pyramid.forEach(([a], i) => { down.uniforms.tMap.value = src.texture; down.uniforms.uPx.value.set(1 / src.width, 1 / src.height); down.uniforms.uFirst.value = i ? 0 : 1; draw(down, a); src = a; });
        let low = pyramid[5][0]; for (let i = 4; i >= 0; i--) { up.uniforms.tMap.value = pyramid[i][0].texture; up.uniforms.tLow.value = low.texture; up.uniforms.uPx.value.set(1 / low.width, 1 / low.height); draw(up, pyramid[i][1]); low = pyramid[i][1]; }
        draw(grade, null); was.value.copy(vp.value); first = false;
    };
    return { render, mirror, air, hide, reset: () => { first = true; } };
};
