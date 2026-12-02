import React from 'react';
import styled from 'styled-components';
import { LoadingRotator } from '@dismoi/ui/atoms';
import { LoadingBig } from '@dismoi/ui/atoms/icons';
import { Notice } from '@dismoi/domain/notice';
import { StatefulContributor } from '@dismoi/domain/contributor';
import FeaturedNotice from './FeaturedNotice';

export interface FeaturedNoticesProps {
  loading?: boolean | undefined;
  notices: Notice[];
  seeNoticeInContext: (notice: Notice) => () => void;
  contributor?: StatefulContributor | undefined;
  className?: string;
}

const FeatureNoticesContainer = styled.section`
  margin-bottom: 40px;
`;

const FeaturedNotices = ({
  loading,
  notices,
  seeNoticeInContext,
  className,
}: FeaturedNoticesProps) => {
  if (typeof loading === 'undefined') {
    return null;
  }

  return (
    <FeatureNoticesContainer className={className}>
      {loading ? (
        <LoadingRotator>
          <LoadingBig />
        </LoadingRotator>
      ) : (
        <>
          {notices.map((notice) => (
            <FeaturedNotice
              key={notice.id}
              loading={false}
              notice={notice}
              seeInContext={seeNoticeInContext(notice)}
            />
          ))}
        </>
      )}
    </FeatureNoticesContainer>
  );
};

export default FeaturedNotices;
