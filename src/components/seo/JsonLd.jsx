import { jsonLd } from '../../lib/seo/site';

/** One or more schema.org blocks as JSON-LD (server component; renders nothing for empty input). */
const JsonLd = ({ data }) => {
  const list = (Array.isArray(data) ? data : [data]).filter(Boolean);
  return list.map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLd(d)} />);
};

export default JsonLd;
