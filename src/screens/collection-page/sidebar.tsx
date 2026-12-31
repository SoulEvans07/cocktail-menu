import { type MouseEvent } from 'react';
import { QrCode } from 'lucide-react';
import { ReactQRCode, type ReactQRCodeProps } from '@lglab/react-qr-code';

import type { StateSetter } from '~/types/common';
import { cn } from '~/utils/cn';
import { cocktailGroups } from '~/model/data/populated';
import { Dialog, DialogContent, DialogTrigger } from '~/components/layout/dialog';
import { ScrollShadowWrapper } from '~/components/scroll-shadow-wrapper';

const qrProps: Omit<ReactQRCodeProps, 'value'> = {
  svgProps: {
    width: '100%',
    height: '100%',
  },
  marginSize: 1,
  dataModulesSettings: { style: 'rounded' },
  finderPatternInnerSettings: { style: 'rounded-sm' },
  finderPatternOuterSettings: { style: 'rounded-sm' },
};

type CollectionSidebarProps = {
  selected: string;
  setSelected: StateSetter<string | 'all'>;
  disabled?: boolean;
};
export function CollectionSidebar(props: CollectionSidebarProps) {
  const { selected, setSelected, disabled } = props;

  return (
    <ScrollShadowWrapper axis="vertical" className="h-full w-12 flex-shrink-0">
      <div className="scrollbar-hidden relative flex h-full w-full flex-col items-center overflow-y-scroll bg-indigo-400 py-2">
        <div
          key="all"
          className={cn(
            'relative z-10 flex w-10 rotate-180 items-center justify-center self-end px-2 py-6 vertical-writing-lr orientation-sideways-left',
            cn({
              'z-0 rounded-br-2xl rounded-tr-2xl bg-indigo-100 text-indigo-800': 'all' === selected,
              [afterCorner]: 'all' === selected,
              [beforeCorner]: 'all' === selected,
            })
          )}
          onClick={(e: MouseEvent) => {
            if (!disabled) {
              e.stopPropagation();
              setSelected('all');
            }
          }}
        >
          All
        </div>
        {cocktailGroups.map(category => (
          <div
            key={category.id}
            className={cn(
              'relative z-10 flex w-10 rotate-180 items-center justify-center self-end px-2 py-6 vertical-writing-lr orientation-sideways-left',
              cn({
                'z-0 rounded-br-2xl rounded-tr-2xl bg-indigo-100 text-indigo-800': category.id === selected,
                [afterCorner]: category.id === selected,
                [beforeCorner]: category.id === selected,
              })
            )}
            onClick={(e: MouseEvent) => {
              if (!disabled) {
                e.stopPropagation();
                setSelected(category.id);
              }
            }}
          >
            {category.label}
          </div>
        ))}
        <Dialog>
          <DialogTrigger className="z-10 mt-auto pt-4">
            <div className="flex aspect-square h-8 w-8 items-center justify-center rounded-full bg-indigo-200 active:bg-indigo-300">
              <QrCode width={20} />
            </div>
          </DialogTrigger>
          <DialogContent>
            <ReactQRCode {...qrProps} value="https://old.dionysus.club" />
          </DialogContent>
        </Dialog>
      </div>
    </ScrollShadowWrapper>
  );
}

const afterCorner = `after:absolute after:-top-8 after:left-0 after:h-8 after:w-4 after:rounded-bl-2xl after:bg-indigo-400 after:shadow-corner-left after:content-[""]'`;
const beforeCorner = `before:absolute before:-bottom-8 before:left-0 before:h-8 before:w-4 before:rounded-tl-2xl before:bg-indigo-400 before:shadow-corner-right before:content-[""]`;
