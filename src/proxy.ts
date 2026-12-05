import { NextResponse, type NextRequest } from 'next/server';
import { resolveCountry } from './config/countries';
import { canIndex } from './config/indexing';
import { stripCountry, switchCountryPath } from './lib/country/paths';
import { globalRegulatoryPath, isRegulatoryPageAvailable } from './config/regulatory';

/**
 * Where a switched-off market's URL goes: the same page on Global (a newsroom
 * article goes to the Global category, as for a market switch). Pages that only
 * exist in a country (its certification pages) go to the Global regulatory page.
 */
function globalFallback(pathname: string, search: string): string {
  const destination = switchCountryPath(pathname + search, 'global');
  const path = destination.split(/[?#]/)[0];
  return isRegulatoryPageAvailable('global', path) ? destination : globalRegulatoryPath;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Leave static resources, API contracts, Next internals and metadata files alone.
  if (/^\/(?:api|_next)(?:\/|$)/.test(pathname) || /\.[^/]+$/.test(pathname)) return NextResponse.next();

  const country = resolveCountry(pathname);
  // Temporary, so search engines keep no permanent record and a market can be
  // switched back on in countries.ts.
  if (!country.enabled) {
    const target = request.nextUrl.clone();
    const fallback = new URL(globalFallback(pathname, request.nextUrl.search), target.origin);
    target.pathname = fallback.pathname;
    target.search = fallback.search;
    return NextResponse.redirect(target, 307);
  }
  const destination = request.nextUrl.clone();
  // `global` is an internal segment, never a second public global website.
  if (!isRegulatoryPageAvailable(country.code, stripCountry(pathname))) {
    destination.pathname = `/${country.code}/__unavailable__`;
  } else if (pathname === '/global' || pathname.startsWith('/global/')) {
    destination.pathname = '/global/__unavailable__';
  } else if (country.code === 'global') {
    destination.pathname = `/global${pathname === '/' ? '' : pathname}`;
  }
  const response = destination.pathname === pathname ? NextResponse.next() : NextResponse.rewrite(destination);
  if (!canIndex(country.code, stripCountry(pathname))) response.headers.set('X-Robots-Tag', 'noindex, follow');
  return response;
}

export const config = { matcher: ['/((?!_next/static|_next/image).*)'] };
