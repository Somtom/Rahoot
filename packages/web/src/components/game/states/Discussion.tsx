"use client"

import { ManagerStatusDataMap } from "@rahoot/common/types/game/status"

type Props = {
  data: ManagerStatusDataMap["SHOW_DISCUSSION"]
}

const Discussion = ({ data: { title, content, image } }: Props) => {
  return (
    <div className="flex h-full flex-1 flex-col justify-center">
      <div className="mx-auto flex h-full w-full max-w-5xl flex-1 flex-col items-center justify-center gap-6 px-4">
        <h2 className="text-center text-3xl font-bold text-white drop-shadow-lg md:text-4xl lg:text-5xl">
          {title}
        </h2>

        {image && (
          <div className="w-full max-w-2xl overflow-hidden rounded-lg">
            <img
              src={image}
              alt={title}
              className="h-auto w-full object-contain"
            />
          </div>
        )}

        <div className="w-full max-w-3xl rounded-lg bg-white/95 p-6 shadow-xl">
          <div className="prose prose-lg max-w-none text-gray-800">
            {content.split("\n").map((line, index) => {
              if (line.startsWith("## ")) {
                return (
                  <h3 key={index} className="mb-3 mt-4 text-xl font-bold text-gray-900">
                    {line.replace("## ", "")}
                  </h3>
                )
              }
              if (line.startsWith("- ")) {
                return (
                  <li key={index} className="ml-4 list-disc text-lg">
                    {line.replace("- ", "")}
                  </li>
                )
              }
              if (line.trim() === "") {
                return <br key={index} />
              }
              return (
                <p key={index} className="mb-2 text-lg">
                  {line}
                </p>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Discussion
