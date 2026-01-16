import { ArrowDown, ArrowUp } from '@untitled-ui/icons-react/build/cjs';
import React, { useLayoutEffect, useState } from 'react';

export interface IHeadCell {
  id: string;
  name?: string | React.JSX.Element;
  rowClassName?: string;
  visible?: boolean;
  sortable?: boolean;
}

interface IProps {
  headCells?: IHeadCell[];
  params?: any;
  setParams?: any;
  tableDataArr: any;
  TableLoaderRowCmp?: any;
  TableRowCmp: any;
  tableRowCmpProps?: any;
  isTableDataLoading?: boolean;
  isTableDataLoadingWithData?: boolean;
  onRowClick?: any;
  isTableRowClickable?: boolean;
  isTableRowClickableCondition?: any;
  trCustomClass?: boolean;
  numberOfSkeletonRows?: number;
  tableHeaderClass?: string;
  tableFooterRowClass?: string;
  footerDataArr?: any;
  TableFooterRowCmp?: any;
  tableFooterRowCmpProps?: any;
  tableFooterClass?: string;
  isTableFooterSticky?: boolean;
  isTableFooterShow?: boolean;
  trCustomBaseHeight?: number;
  totalHeight?: string;
  tableBodyRowClass?: string;
  getRowClass?: any;
  isDisplaySubData?: boolean;
  SubDataCmp?: any;
  selectedData?: any;
  selectedRows?: any;
  subDataRowCmpProps?: any;
  tableWrapClass?: string;
  onMouseEnter?: any;
  onMouseLeave?: any;
  tableSortingOnClick?: any;
  tableRowHeight?: string;
  isTableMetadata?: boolean;
}

const TableCmp = ({
  headCells,
  params,
  setParams,
  tableDataArr,
  TableLoaderRowCmp,
  TableRowCmp,
  tableRowCmpProps = {},
  isTableDataLoading,
  isTableDataLoadingWithData,
  onRowClick,
  isTableRowClickable,
  isTableRowClickableCondition,
  trCustomClass,
  tableWrapClass,
  tableHeaderClass,
  tableFooterClass,
  tableFooterRowClass,
  numberOfSkeletonRows = 5,
  TableFooterRowCmp,
  footerDataArr = [],
  tableFooterRowCmpProps = {},
  isTableFooterSticky = false,
  isTableFooterShow = false,
  trCustomBaseHeight,
  tableBodyRowClass,
  totalHeight,
  getRowClass,
  isDisplaySubData = false,
  SubDataCmp,
  selectedData,
  selectedRows,
  subDataRowCmpProps = {},
  onMouseEnter,
  onMouseLeave,
  tableSortingOnClick,
  tableRowHeight,
  isTableMetadata,
}: IProps) => {
  const [headCellsModified, setHeadCellsModified] = useState<IHeadCell[]>([]);
  useLayoutEffect(() => {
    const modifiedHead = headCells?.map((cell) => ({
      ...cell,
      visible: cell.visible !== undefined ? cell.visible : true,
    }));
    if (modifiedHead) setHeadCellsModified(modifiedHead);
  }, [headCells]);

  const calculateHeight = (length: any, index: any) => {
    if (length <= 12 && index === length - 1 && trCustomBaseHeight) {
      let baseHeightDecrementNumber = trCustomBaseHeight;
      const additionalHeight = (length - 1) * 42;
      baseHeightDecrementNumber += additionalHeight;

      return `calc(${totalHeight} - ${baseHeightDecrementNumber}px)`;
    }

    return 'auto';
  };

  return (
    <>
      <table
        className={`table text-sm text-left text-nowrap whitespace-nowrap ${tableWrapClass}`}
      >
        {headCellsModified && (
          <thead
            className={`text-xs leading-[1.5] text-grayLight600 font-medium bg-gray50  ${tableHeaderClass}`}
          >
            <tr className="border-b border-utilityGray200">
              {headCellsModified.map((head: IHeadCell, index: any) => (
                <th
                  scope="col"
                  className={`${head.rowClassName} px-3 py-[9px] font-medium ${
                    head.sortable ? 'cursor-pointer' : ''
                  } ${head.visible ? '' : 'hidden'}`}
                  key={index}
                  onClick={() => {
                    if (isTableDataLoading) return;

                    if (head.sortable && setParams) {
                      if (tableSortingOnClick) {
                        tableSortingOnClick();
                      }
                      setParams((old: any) => ({
                        ...old,
                        sortType:
                          params.sortType === 'desc' &&
                          params.sortField === head.id
                            ? 'asc'
                            : 'desc',
                        sortField: head.id,
                      }));
                    }
                  }}
                >
                  <div className={`flex items-center `}>
                    <span>{head.name}</span>
                    {head.sortable && params && (
                      <>
                        {params.sortField === head.id ? (
                          <>
                            {params.sortType === 'desc' ? (
                              <ArrowDown
                                className={`w-4 h-4 cursor-pointer flex-none ms-1`}
                              />
                            ) : (
                              <ArrowUp
                                className={`w-4 h-4 cursor-pointer flex-none ms-1`}
                              />
                            )}
                          </>
                        ) : (
                          <>
                            {params.sortType === 'desc' ? (
                              <ArrowUp
                                className={`w-4 h-4 cursor-pointer flex-none ms-1 text-gray-300`}
                              />
                            ) : (
                              <ArrowDown
                                className={`w-4 h-4 cursor-pointer flex-none ms-1 text-gray-300`}
                              />
                            )}
                          </>
                        )}
                      </>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
        )}

        <tbody>
          {tableDataArr.length > 0 ? (
            <>
              {tableDataArr.map((data: any, index: any) => (
                <React.Fragment
                  key={`${data.id || index}_${data?.contactType || ''}_${
                    params?.page ?? 'PAGE_NUMBER'
                  }`}
                >
                  <tr
                    key={`${data.id || index}_${data?.contactType || ''}_${
                      params?.page ?? 'PAGE_NUMBER'
                    }`}
                    className={`text-grayLight600 border-b border-utilityGray200 font-normal text-xs bg-transparent transition-all duration-[0.5s] table-icon-on-hover ${
                      isTableMetadata ? 'p-4' : 'table-col-space-common'
                    } ${
                      tableRowHeight === 'sm'
                        ? 'table-col-height-sm'
                        : 'table-col-height-md '
                    } ${tableBodyRowClass} ${
                      data.hasUnreadNotification ? 'notification-row' : ''
                    } ${getRowClass ? getRowClass(data) : ''} ${
                      (
                        isTableRowClickableCondition
                          ? isTableRowClickableCondition(data)
                          : isTableRowClickable
                      )
                        ? 'cursor-pointer hover:bg-utilityGray100'
                        : ''
                    }`}
                    style={{
                      height:
                        trCustomClass && data.id == 0
                          ? calculateHeight(tableDataArr.length, index)
                          : '',
                    }}
                    onClick={() => {
                      const isClickable = isTableRowClickableCondition
                        ? isTableRowClickableCondition(data)
                        : isTableRowClickable;

                      if (isClickable && onRowClick) {
                        onRowClick(data);
                      }
                    }}
                    onMouseEnter={() => onMouseEnter && onMouseEnter(data)}
                    onMouseLeave={() => onMouseLeave && onMouseLeave(data)}
                  >
                    <TableRowCmp
                      data={data}
                      currentIndex={index}
                      {...tableRowCmpProps}
                    />
                  </tr>
                  {isDisplaySubData &&
                    selectedData?.id === data?.id &&
                    SubDataCmp && (
                      <SubDataCmp {...subDataRowCmpProps} data={data} />
                    )}

                  {isDisplaySubData &&
                    selectedRows &&
                    selectedRows[data.id] &&
                    SubDataCmp && (
                      <SubDataCmp
                        data={data}
                        currentIndex={index}
                        {...subDataRowCmpProps}
                      />
                    )}
                </React.Fragment>
              ))}
              {isTableDataLoadingWithData && TableLoaderRowCmp
                ? [...Array(numberOfSkeletonRows)].map((_, index) => (
                    <tr
                      key={index}
                      className={`text-grayLight900 text-xs font-normal border-b border-gray100 ${
                        isTableMetadata ? 'p-4' : 'table-col-space-common'
                      } ${
                        tableRowHeight === 'sm'
                          ? 'table-col-height-sm'
                          : 'table-col-height-md '
                      } ${tableBodyRowClass}`}
                    >
                      <TableLoaderRowCmp key={index} {...tableRowCmpProps} />
                    </tr>
                  ))
                : false}
            </>
          ) : isTableDataLoading && TableLoaderRowCmp ? (
            [...Array(numberOfSkeletonRows)].map((_, index) => (
              <tr
                key={index}
                className={`text-grayLight900 text-xs font-normal border-b border-gray100 ${
                  isTableMetadata ? 'p-4' : 'table-col-space-common'
                } ${
                  tableRowHeight === 'sm'
                    ? 'table-col-height-sm'
                    : 'table-col-height-md '
                } ${tableBodyRowClass}`}
              >
                <TableLoaderRowCmp key={index} {...tableRowCmpProps} />
              </tr>
            ))
          ) : (
            false
          )}
        </tbody>
        {!isTableFooterSticky &&
          !isTableDataLoading &&
          tableDataArr.length > 0 &&
          footerDataArr?.length > 0 &&
          TableFooterRowCmp && (
            <tfoot className={`${tableFooterClass}`}>
              {footerDataArr.map((data: any, index: any) => (
                <tr
                  key={index}
                  className={`text-grayLight900 text-xs font-normal border-b border-utilityGray200 ${
                    isTableMetadata ? 'p-4' : 'table-col-space-common'
                  } ${
                    tableRowHeight === 'sm'
                      ? 'table-col-height-sm'
                      : 'table-col-height-md '
                  } ${tableFooterRowClass}`}
                >
                  <TableFooterRowCmp data={data} {...tableFooterRowCmpProps} />
                </tr>
              ))}
            </tfoot>
          )}
        {isTableFooterShow &&
          footerDataArr?.length > 0 &&
          TableFooterRowCmp && (
            <tfoot className={`${tableFooterClass}`}>
              {footerDataArr.map((data: any, index: any) => (
                <tr
                  key={index}
                  className={`text-grayLight900 text-xs font-normal border-b border-utilityGray200 ${
                    isTableMetadata ? 'p-4' : 'table-col-space-common'
                  } ${
                    tableRowHeight === 'sm'
                      ? 'table-col-height-sm'
                      : 'table-col-height-md '
                  } ${tableFooterRowClass}`}
                >
                  <TableFooterRowCmp data={data} {...tableFooterRowCmpProps} />
                </tr>
              ))}
            </tfoot>
          )}
      </table>
      {isTableFooterSticky && TableFooterRowCmp && tableDataArr.length > 0 && (
        <table className="table text-sm text-left text-nowrap whitespace-nowrap sticky bottom-0">
          <thead
            className={`text-xs text-grayLight600 font-medium bg-gray50 invisible ${tableHeaderClass}`}
          >
            <tr className="border-b border-utilityGray200">
              {headCellsModified.map((head: IHeadCell, index: any) => (
                <th
                  scope="col"
                  className={`${head.rowClassName} px-5 py-0 font-medium ${
                    head.sortable ? 'cursor-pointer' : ''
                  } ${head.visible ? '' : 'hidden'}`}
                  key={index}
                  onClick={() => {
                    if (head.sortable && setParams) {
                      if (tableSortingOnClick) {
                        tableSortingOnClick();
                      }
                      setParams((old: any) => ({
                        ...old,
                        sortType:
                          params.sortType === 'desc' &&
                          params.sortField === head.id
                            ? 'asc'
                            : 'desc',
                        sortField: head.id,
                      }));
                    }
                  }}
                >
                  <div className={`flex items-center `}>
                    <span className="leading-[0]">{head.name}</span>
                    {head.sortable && params && (
                      <>
                        {params.sortField === head.id ? (
                          <>
                            {params.sortType === 'desc' ? (
                              <ArrowDown className="w-4 h-0 cursor-pointer flex-none ms-1" />
                            ) : (
                              <ArrowUp className="w-4 h-0 cursor-pointer flex-none ms-1" />
                            )}
                          </>
                        ) : (
                          <>
                            {params.sortType === 'desc' ? (
                              <ArrowUp className="w-4 h-0 cursor-pointer flex-none ms-1 text-gray-300" />
                            ) : (
                              <ArrowDown className="w-4 h-0 cursor-pointer flex-none ms-1 text-gray-300" />
                            )}
                          </>
                        )}
                      </>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          {footerDataArr.length > 0 && TableFooterRowCmp && (
            <tfoot className={`${tableFooterClass}`}>
              {footerDataArr.map((data: any, index: any) => (
                <tr
                  key={index}
                  className={`text-grayLight900 text-xs font-normal border-b border-utilityGray200 ${tableFooterRowClass}`}
                >
                  <TableFooterRowCmp data={data} {...tableFooterRowCmpProps} />
                </tr>
              ))}
            </tfoot>
          )}
        </table>
      )}
    </>
  );
};

export default TableCmp;
