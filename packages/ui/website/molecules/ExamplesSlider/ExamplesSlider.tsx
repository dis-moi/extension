import React, { useEffect, useRef } from 'react';
import Slider from 'react-slick';
import styled, { useTheme } from 'styled-components';
import 'slick-carousel/slick/slick.css';
import DisMoiScreenshotDesktop1 from 'assets/img/website/screenshots/dismoi-screenshot-le-même-en-local-desktop.jpg';
import DisMoiScreenshotMobile1 from 'assets/img/website/screenshots/dismoi-screenshot-le-même-en-local-mobile.jpg';
import DisMoiScreenshotDesktop2 from 'assets/img/website/screenshots/dismoi-screenshot-selon-que-choisir-desktop.jpg';
import DisMoiScreenshotMobile2 from 'assets/img/website/screenshots/dismoi-screenshot-selon-que-choisir-mobile.jpg';
import DisMoiScreenshotDesktop3 from 'assets/img/website/screenshots/dismoi-screenshot-biet-thomas-desktop.jpg';
import DisMoiScreenshotMobile3 from 'assets/img/website/screenshots/dismoi-screenshot-biet-thomas-mobile.jpg';
import SectionTitle from '../../atoms/Titles/SectionTitle';
import SmallTitle from '../../atoms/Titles/SmallTitle';
import SectionArrow from '../../atoms/SectionArrow/SectionArrow';
import ArtDirectedImage, {
  Picture,
} from '../../atoms/ArtDirectedImage/ArtDirectedImage';
import { useTranslation } from 'react-i18next';

const StyledSmallTitle = styled(SmallTitle)`
  color: ${(props) => props.theme.website.secondaryColorDarker};
`;

const SliderWrapper = styled.div`
  position: relative;
`;

const StyledSectionArrow = styled(SectionArrow)`
  position: absolute;
  top: 50%;
  path {
    fill: ${(props) => props.theme.website.secondaryColor};
  }
`;

const ArrowPrev = styled(StyledSectionArrow)`
  display: none;
  @media (min-width: ${(props) => props.theme.tabletWidth}) {
    display: block;
    left: -32.5px;
    transform: translateY(-50%) rotate(90deg);
  }
  @media (min-width: ${(props) => props.theme.desktopWidth}) {
    left: -12.5px;
  }
`;

const ArrowNext = styled(StyledSectionArrow)`
  display: none;
  @media (min-width: ${(props) => props.theme.tabletWidth}) {
    display: block;
    right: -32.5px;
    transform: translateY(-50%) rotate(-90deg);
  }
  @media (min-width: ${(props) => props.theme.desktopWidth}) {
    right: -12.5px;
  }
`;

export interface Example {
  mobile: Picture;
  desktop: Picture;
  alt: string;
  title: string;
  buttonText: string;
}

const DESKTOP_SIZE = { width: 2800, height: 1760 };

export const examples: Example[] = [
  {
    mobile: { src: DisMoiScreenshotMobile1, width: 1000, height: 1454 },
    desktop: { src: DisMoiScreenshotDesktop1, ...DESKTOP_SIZE },
    alt: 'home.examples.example1.alt',
    title: 'home.examples.example1.title',
    buttonText: 'home.examples.example1.buttonText',
  },
  {
    mobile: { src: DisMoiScreenshotMobile2, width: 1000, height: 1407 },
    desktop: { src: DisMoiScreenshotDesktop2, ...DESKTOP_SIZE },
    alt: 'home.examples.example2.alt',
    title: 'home.examples.example2.title',
    buttonText: 'home.examples.example2.buttonText',
  },
  {
    mobile: { src: DisMoiScreenshotMobile3, width: 1000, height: 1454 },
    desktop: { src: DisMoiScreenshotDesktop3, ...DESKTOP_SIZE },
    alt: 'home.examples.example3.alt',
    title: 'home.examples.example3.title',
    buttonText: 'home.examples.example3.buttonText',
  },
];

export interface ExamplesSliderProps {
  className?: string;
  examples: [Example, ...Example[]];
}

const ExamplesSlider = styled(
  ({ className, examples }: ExamplesSliderProps) => {
    const { t } = useTranslation('website');
    const { tabletWidth } = useTheme();
    const [, setTabButtonIndex] = React.useState<number>(0);
    const [settings, setSettings] = React.useState({
      dots: false,
      arrows: false,
      infinite: true,
      // fade: true,
      // lazyLoad: true, // bug ts ?
      slidesToShow: 1,
      slidesToScroll: 1,
      autoplay: false,
      speed: 500,
      autoplaySpeed: 3500,
      // pauseOnHover: true,
      beforeChange: (current: number, next: number) => {
        setTabButtonIndex(next);
      },
    });

    const sliderRef = useRef<Slider | null>(null);

    const setSliderPlaying = () => {
      if (sliderRef?.current) {
        const offset = window.pageYOffset;
        const coverHeight =
          document.querySelector('#cover')?.getBoundingClientRect().height || 0;
        const isVisibleEnough = offset > coverHeight / 2;
        if (isVisibleEnough) {
          sliderRef.current.slickPlay();
        } else {
          sliderRef.current.slickPause();
        }
      }
    };
    useEffect(() => {
      window.addEventListener('scroll', setSliderPlaying);
      return () => window.removeEventListener('scroll', setSliderPlaying);
    }, []);

    return (
      <div className={className}>
        <StyledSmallTitle>{t('home.examples.forExample')}</StyledSmallTitle>
        <SliderWrapper>
          <Slider
            ref={(slider) => {
              sliderRef.current = slider;
            }}
            {...settings}
          >
            {examples &&
              examples.map<React.ReactNode>((example, index) => (
                <div key={index}>
                  <SectionTitle>{t(example.title)}</SectionTitle>
                  <ArtDirectedImage
                    alt={t(example.alt)}
                    narrow={example.mobile}
                    wide={example.desktop}
                    wideFrom={tabletWidth}
                    narrowSizes="(max-width: 632px) calc(100vw - 32px), 600px"
                    wideSizes="800px"
                    eager={index === 0}
                  />
                </div>
              ))}
          </Slider>
          <ArrowPrev
            handleClick={() => {
              setSettings({ ...settings, autoplay: false });
              sliderRef?.current && sliderRef.current.slickPrev();
            }}
          />
          <ArrowNext
            handleClick={() => {
              setSettings({ ...settings, autoplay: false });
              sliderRef?.current && sliderRef.current.slickNext();
            }}
          />
        </SliderWrapper>
        {/* <StyledTabButton
          buttons={examples.reduce(
            (acc: ButtonProps[], example: Example, index: number) => [
              ...acc,
              {
                text: t(example.buttonText),
                handleClick: () => {
                  setSettings({ ...settings, autoplay: false });
                  sliderRef?.current && sliderRef.current.slickGoTo(index);
                }
              }
            ],
            []
          )}
          color="greenDarker"
          activeIndex={tabButtonIndex}
          setActiveIndex={setTabButtonIndex}
        /> */}
      </div>
    );
  },
)`
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 100%;

  .slick-track {
    display: flex !important;
    .slick-slide {
      height: inherit !important;
      div {
        height: 100%;
      }
      div[tabindex] {
        text-align: center;
        display: flex !important;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        ${SectionTitle} {
          color: ${(props) => props.theme.website.secondaryColorDarker};
          font-weight: normal;
          margin: auto 0;
        }
        img {
          margin-top: 15px;
          border: 1px solid ${(props) => props.theme.website.greyColorDarker};
          box-shadow: ${(props) => props.theme.website.boxShadow};
          display: initial;
          width: calc(100vw - 32px);
          max-width: 600px;
          height: auto;
          @media (min-width: ${(props) => props.theme.tabletWidth}) {
            margin-top: 20px;
            width: auto;
            max-width: none;
            height: calc(100vh - 120px);
            max-height: 450px;
          }
          @media (min-width: ${(props) => props.theme.desktopWidth}) {
            margin-top: 25px;
            max-height: 500px;
          }
        }
      }
    }
  }
`;

export default ExamplesSlider;
