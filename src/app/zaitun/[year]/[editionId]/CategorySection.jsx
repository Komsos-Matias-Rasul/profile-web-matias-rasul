"use client"
import Link from "next/link"
import Image from "next/image"
import { useState, useEffect } from "react"
import { sanitizePlainText } from "@/helpers/text"

const getArticleContent = async (categoryId, callback) => {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/articles?category=${categoryId}`)
    if (!res.ok) {
      throw new Error("failed to fetch articles")
    }
    const jsonData = await res.json()
    callback(jsonData.data)
  } catch (err) {
    console.error(err)
  }
}

const CategorySection = ({ categoryId, categoryTitle }) => {
  const [contents, setContents] = useState([])
  useEffect(() => {
    getArticleContent(categoryId, setContents)
  }, [categoryId])
  return (
    <div className="mb-20 min-w-0">
      <h3 className="font-ibara font-medium text-2xl my-4 text-xmas-secondary break-words">{sanitizePlainText(categoryTitle)}</h3>
      <div className="flex flex-col gap-12 lg:gap-4 min-w-0">
        {
          contents.length > 0 ?
          contents.map((item, i) => {
            const cleanTitle = sanitizePlainText(item.title)
            const cleanThumbText = sanitizePlainText(item.thumbText)
            return (
              <div key={i} className="flex flex-col lg:flex-row items-center gap-4 min-w-0">
                <Link href={`/zaitun/${item.year}/${item.editionId}/${item.slug}`} className="w-full lg:w-56 flex-shrink-0">
                <div className="relative w-full lg:w-56 aspect-[5/4] lg:aspect-[4/5] overflow-hidden rounded-lg">
                  <div className="relative w-full lg:w-56 aspect-[5/4] lg:aspect-[4/5] bg-xmas-tertiary/25 hover:scale-110 ease-in-out duration-500">
                    <Image
                      loading="lazy"
                      src={process.env.NEXT_PUBLIC_GCLOUD_PREFIX + item.thumbImg}
                      fill
                      alt={cleanTitle}
                      className="object-cover"
                    />
                  </div>
                </div>
                </Link>
                <div className="w-full min-w-0 flex-1">
                  <Link href={`/zaitun/${item.year}/${item.editionId}/${item.slug}`}>
                    <h3 className="text-3xl font-ibara font-semibold text-xmas-primary hover:text-xmas-tertiary transition-colors break-words">{cleanTitle}</h3>
                  </Link>
                  <p className="text-xmas-dark line-clamp-3 mt-2 text-base lg:text-xl break-words">{cleanThumbText}</p>
                  <div className="mt-2">
                    <p className="text-xs md:text-sm lg:text-base text-xmas-secondary uppercase break-words">{sanitizePlainText(item.writerName)}</p>
                    <p className="text-xs md:text-sm lg:text-base text-xmas-tertiary">{new Date(item.publishedAt).toLocaleDateString('id-US', {dateStyle: "long"})}</p>
                  </div>
                </div>
              </div>
            )
          })
          :
          [0,1,2].map((i) => {return (
            <div key={i} className="flex gap-4">
              <div className="w-56 aspect-[4/5] flex-shrink-0 bg-xmas-tertiary/25 rounded-lg animate-pulse" />
              <div className="flex w-full flex-col gap-2 justify-center">
                <div className="w-full h-10 bg-xmas-tertiary/25 rounded-lg animate-pulse" />
                <div className="w-2/3 h-5 bg-xmas-tertiary/25 rounded-full animate-pulse" />
                <div className="w-2/3 h-5 bg-xmas-tertiary/25 rounded-full animate-pulse" />
              </div>
            </div>
          )})
        }
      </div>
    </div>
  )
}

export default CategorySection