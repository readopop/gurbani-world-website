import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { BRAND_CONFIG } from '../data/brand';
import { PAGE_META } from '../data/pageMeta';

const BASE_URL = 'https://gurbaniworld.netlify.app';
// Use an existing public asset so social previews and schema do not point to missing files.
const DEFAULT_OG_IMAGE = `${BASE_URL}/logo.png`;
const APP_LOGO_URL = `${BASE_URL}/logo.png`;

export default function usePageMeta() {
  const { pathname } = useLocation();
  const path = pathname.length > 1 ? pathname.replace(/\\/+$/, '') : pathname;

  useEffect(() => {
    const activeSeo = PAGE_META[path] || PAGE_META.notFound;
    const isKnownRoute = Boolean(PAGE_META[path]);
    const canonicalUrl = `${BASE_URL}${path === '/' ? '/' : path}`;
    const pageImage = activeSeo.image || DEFAULT_OG_IMAGE;

    document.title = activeSeo.title;

    const upsertMeta = (attrName, attrValue, content) => {
      let tag = document.querySelector(`meta[${attrName}="${attrValue}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attrName, attrValue);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    upsertMeta('name', 'description', activeSeo.desc);

    // Keep error/unknown routes out of search results.
    upsertMeta('name', 'robots', isKnownRoute ? 'index, follow' : 'noindex, nofollow');

    // Keep one canonical URL per known route; omit canonicals on the 404 route.
    const canonicalId = 'gurbani-world-canonical';
    let canonicalLink = document.getElementById(canonicalId);
    if (isKnownRoute) {
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.id = canonicalId;
        canonicalLink.rel = 'canonical';
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.href = canonicalUrl;
      upsertMeta('property', 'og:url', canonicalUrl);
    } else {
      canonicalLink?.remove();
      document.querySelector('meta[property="og:url"]')?.remove();
    }

    upsertMeta(
      'name',
      'keywords',
      'Gurbani World, Gurbani World App, Gurbani App, Nitnem App, Sikh Spiritual App, Gurbani Search, Sikh Learning, Sikh History, Waheguru Simran, Daily Hukamnama, Singh Tech, SINGH TECH',
    );

    // Open Graph and Twitter preview metadata.
    upsertMeta('property', 'og:title', activeSeo.title);
    upsertMeta('property', 'og:description', activeSeo.desc);
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', 'Gurbani World');
    upsertMeta('property', 'og:image', pageImage);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', activeSeo.title);
    upsertMeta('name', 'twitter:description', activeSeo.desc);
    upsertMeta('name', 'twitter:image', pageImage);

    // Dynamic brand crest favicon.
    const faviconSvg = encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="18" fill="#053E41"/><rect x="40" y="13" width="2.5" height="22" fill="#F97316"/><polygon points="42.5,13.5 72,20 42.5,26.5" fill="#FF6B00"/><circle cx="51.5" cy="20" r="2.2" stroke="#1E1B4B" stroke-width="1.3" fill="none"/><text x="50" y="53" text-anchor="middle" fill="#FFFFFF" font-size="24" font-weight="800" font-family="sans-serif">ਗੁਰਬਾਣੀ</text><text x="21.5" y="83" text-anchor="middle" fill="#FACC15" font-size="22" font-weight="900" font-family="sans-serif">W</text><circle cx="42.5" cy="74.5" r="10" fill="#2563EB"/><path d="M36 70C39 68 44 68 47 70C48 72 46 75 43 75C40 75 39 79 37 80C35 78 35 73 36 70Z" fill="#84CC16"/><text x="73" y="83" text-anchor="middle" fill="#FACC15" font-size="22" font-weight="900" font-family="sans-serif">RLD</text></svg>`,
    );
    let linkIcon = document.querySelector("link[rel~='icon']");
    if (!linkIcon) {
      linkIcon = document.createElement('link');
      linkIcon.rel = 'icon';
      document.head.appendChild(linkIcon);
    }
    linkIcon.href = `data:image/svg+xml,${faviconSvg}`;

    // Only publish real social profile URLs; exclude placeholder links and store URLs.
    const sameAsLinks = [
      BRAND_CONFIG.socialLinks?.facebook,
      BRAND_CONFIG.socialLinks?.instagram,
      BRAND_CONFIG.socialLinks?.youtube,
    ]
      .filter((social) => social?.url && !social.isPlaceholder && /^https?:\\/\\//.test(social.url))
      .map((social) => social.url);

    // Inject Organization, WebSite, and SoftwareApplication structured data.
    const schemaId = 'gurbani-world-jsonld';
    let scriptTag = document.getElementById(schemaId);
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = schemaId;
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }

    const structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${BASE_URL}/#organization`,
          name: 'Singh Tech',
          alternateName: ['SINGH TECH', 'Singh Creations'],
          url: `${BASE_URL}/`,
          logo: {
            '@type': 'ImageObject',
            url: APP_LOGO_URL,
          },
          sameAs: sameAsLinks,
          description:
            'Singh Tech is the developer and publisher of the Gurbani World Android application and its supporting digital services.',
        },
        {
          '@type': 'WebSite',
          '@id': `${BASE_URL}/#website`,
          url: `${BASE_URL}/`,
          name: 'Gurbani World',
          alternateName: 'Gurbani World App',
          publisher: {
            '@id': `${BASE_URL}/#organization`,
          },
          inLanguage: ['en', 'pa'],
        },
        {
          '@type': 'SoftwareApplication',
          '@id': `${BASE_URL}/#software`,
          name: 'Gurbani World',
          alternateName: 'Gurbani World by Singh Tech',
          description:
            'Gurbani World is an Android app for Gurbani and Sikh learning, with daily Hukamnama Sahib, Nitnem Banis, a Gurbani library, Simran tools, and Sikh educational resources.',
          url: `${BASE_URL}/`,
          image: pageImage,
          mainEntityOfPage: isKnownRoute ? canonicalUrl : `${BASE_URL}/`,
          applicationCategory: 'BooksAndReferenceApplication',
          operatingSystem: 'Android',
          identifier: {
            '@type': 'PropertyValue',
            propertyID: 'Google Play package name',
            value: 'com.singhcreations.gurbaniworld',
          },
          featureList: [
            'Daily Hukamnama Sahib',
            '30+ Nitnem Banis',
            'Gurbani Library & Search',
            'Simran Mala Counter',
            'Sikh History & Educational Resources',
          ],
          installUrl: BRAND_CONFIG.playStoreUrl,
          downloadUrl: BRAND_CONFIG.playStoreUrl,
          author: {
            '@id': `${BASE_URL}/#organization`,
          },
          publisher: {
            '@id': `${BASE_URL}/#organization`,
          },
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'INR',
            availability: 'https://schema.org/OnlineOnly',
            url: BRAND_CONFIG.playStoreUrl,
          },
        },
      ],
    };

    scriptTag.textContent = JSON.stringify(structuredData);
  }, [path]);
}
