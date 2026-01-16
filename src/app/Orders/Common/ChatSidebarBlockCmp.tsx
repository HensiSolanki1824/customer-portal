import { Attachment01, Send01 } from '@untitled-ui/icons-react/build/cjs';
import React, { useRef } from 'react';
import icon from 'src/assets/img/Avatar1.png';
import pdf from 'src/assets/img/pdf-icon.webp';
import ButtonCmp from 'src/components/ButtonCmp';
import InputText from 'src/components/InputText/InputText';
import TruncateTextCmp from 'src/components/TruncateText';

const ChatSidebarBlockCmp = () => {
  const nameRef = useRef<HTMLHeadingElement>(null);
  const pdfNameRef = useRef<HTMLHeadingElement>(null);

  return (
    <>
      <div className="w-full flex-1 rounded-xl border border-gray100 bg-gray25 flex flex-col">
        <div className="px-6 py-5 border-b border-utilityGray200">
          <div className="flex items-center gap-x-1.5">
            <TruncateTextCmp message="Chat with Nour" refName={nameRef}>
              <h6
                className="text-grayLight900 text-[14px] leading-[20px] font-semibold truncate"
                ref={nameRef}
              >
                Chat with Nour
              </h6>
            </TruncateTextCmp>
          </div>
          <div className="flex items-center gap-x-1.5">
            <p className="w-1.5 h-1.5 bg-successSecondary rounded-full"></p>
            <p className="text-textSecondary text-xs font-medium">Online</p>
          </div>
        </div>
        <div className="px-6 py-4 flex-1 overflow-auto custom-scrollbar-v2 flex">
          <ul className="w-full mt-auto space-y-3">
            <li className="flex gap-x-2 items-center py-3">
              <p className="h-px border border-utilityGray200 w-full"></p>
              <p className="text-grayLight600 text-xs font-medium text-nowrap">
                Today
              </p>
              <p className="h-px border border-utilityGray200 w-full"></p>
            </li>
            <li className="flex items-start gap-x-3 max-w-[85%] ">
              <div className="relative flex-none">
                <img
                  src={icon}
                  alt="chat"
                  className="table-profile-icn-circle-xl w-8 h-8"
                />
                <p className="border-[1.5px] border-white bg-successSecondary rounded-full w-2.5 h-2.5 absolute bottom-0 right-0"></p>
              </div>
              <div className="space-y-1 min-w-[80%]">
                <h6 className="text-grayLight600 text-xs font-normal">
                  Phoenix Baker, 2:20pm
                </h6>
                <div className="rounded-lg border border-utilityGray200 px-3.5 py-2 text-grayLight900 text-xs font-normal rounded-tl-none bg-utilityGray100">
                  Hey Olivia, can you please review the latest design when you
                  can?
                </div>
                <div className="rounded-lg border border-utilityGray200 px-3.5 py-2 text-grayLight900 text-xs font-normal rounded-tl-none bg-white">
                  <div className="flex items-center gap-x-3">
                    <div className="flex-none">
                      <img
                        src={pdf}
                        alt="pdf"
                        className="w-10 h-10 object-contain"
                      />
                    </div>
                    <div className="flex-1">
                      <TruncateTextCmp
                        message="Tech requirements.pdf"
                        refName={pdfNameRef}
                      >
                        <h6
                          className="text-textSecondary text-xs leading-[1.5] font-medium truncate"
                          ref={pdfNameRef}
                        >
                          Phoenix Baker, 2:20pm
                        </h6>
                      </TruncateTextCmp>
                      <p className="text-grayLight600 text-xs leading-[1.5] font-normal">
                        1.2 MB
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </li>
            <li className="flex items-start gap-x-3 max-w-[85%] justify-end ml-auto">
              <div className="space-y-1 min-w-[80%]">
                <h6 className="text-grayLight600 text-xs font-normal text-right">
                  2:20pm
                </h6>
                <div className="rounded-lg px-3.5 py-2 text-grayLight900 text-xs font-normal rounded-tr-none bg-primary50">
                  Sure thing, I&lsquo;ll have a look today.
                </div>
              </div>
            </li>
          </ul>
        </div>
        <form>
          <div className="border-t border-utilityGray200 px-4 py-3 flex gap-x-1.5">
            <InputText
              inputName="message"
              placeholder={'Message'}
              id="chatInput"
              className=""
              value={''}
              onChangeFunc={() => {}}
              parentClassName="flex-1"
            />

            <ButtonCmp
              className="btn-default btn-square-md btn_secondary_black"
              icon={<Attachment01 className="w-4 h-4" />}
            >
              <></>
            </ButtonCmp>
            <ButtonCmp
              className="btn-default btn-square-md btn_secondary_black"
              icon={<Send01 className="w-4 h-4" />}
              disabled={true}
            >
              <></>
            </ButtonCmp>
          </div>
        </form>
      </div>
    </>
  );
};

export default ChatSidebarBlockCmp;
