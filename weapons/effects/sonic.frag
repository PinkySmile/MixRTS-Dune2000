uniform sampler2D u_backdrop; // What is behind the lens
uniform vec2 u_resolution;    // Backdrop size in pixels
uniform vec2 u_lensCenter;    // Center of sprite in SFML top-left pixels
uniform float u_radius;       // Half of texture size

// Integer division toward zero, matching the original (dx * 2) / 3 lookup.
float divTowardZero(float value)
{
	return value < 0.0 ? ceil(value) : floor(value);
}

void main()
{
	float n = u_radius * 2.0;
	vec2 tex = gl_TexCoord[0].xy;
	vec2 pixel = floor(tex * n);
	vec2 d = pixel - vec2(u_radius);
	vec2 screenPerSprite = vec2(
		1.0 / max(abs(dFdx(tex.x)) * n, 0.0001),
		1.0 / max(abs(dFdy(tex.y)) * n, 0.0001)
	);

	// Outside the circle the battlefield pixel stays unchanged.
	vec2 sampleCoord = vec2(gl_FragCoord.x, u_resolution.y - gl_FragCoord.y);

	if (dot(d, d) <= u_radius * u_radius) {
		// Original: sx = r + (dx * 2) / 3, sy = r + (dy * 2) / 3
		vec2 srcPixel = vec2(u_radius) + vec2(
			divTowardZero((d.x * 2.0) / 3.0),
			divTowardZero((d.y * 2.0) / 3.0)
		);

		sampleCoord = u_lensCenter + vec2(0.5) + (srcPixel - vec2(u_radius)) * screenPerSprite;
	}

	vec2 sampleUV = clamp(
		vec2(sampleCoord.x, u_resolution.y - sampleCoord.y) / u_resolution,
		0.0, 1.0
	);

	gl_FragColor = texture2D(u_backdrop, sampleUV);
}
