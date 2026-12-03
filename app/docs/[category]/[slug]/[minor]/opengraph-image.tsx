import { ImageResponse } from 'next/og';
import { OG_SIZE, ogFonts } from '../../../../components/og';
import { PageCard } from '../../../../components/ogPage';
import { minorPageText } from '../../../../../lib/docs/changelog';
import { findMinorPage, minorParams, packageNameOf, type MinorParams } from '../../../../../lib/docs/changelogPages';

// The social card of an older minor's changelog page, as on every other docs page

export function generateStaticParams(): MinorParams[] {
  return minorParams();
}

export function generateImageMetadata({ params }: { params: MinorParams }) {
  const found = findMinorPage(params);
  return [{
    id: 'card',
    alt: `${found ? minorPageText(found.minor, packageNameOf(found.page)).name : 'Changelog'}: VaneUI docs`,
    size: OG_SIZE,
    contentType: 'image/png',
  }];
}

export default async function Image({ params }: { params: Promise<MinorParams> }) {
  const found = findMinorPage(await params);
  const text = found ? minorPageText(found.minor, packageNameOf(found.page)) : { name: 'Changelog', description: '' };
  return new ImageResponse(
    <PageCard eyebrow={found?.section.name ?? 'Reference'} name={text.name} description={text.description} right="vaneui.com/docs"/>,
    { ...OG_SIZE, fonts: await ogFonts() },
  );
}
