
const DESTINATIONS_API_URL = "http://localhost:5170/api/Destinacija/SveDestinacije"; 

const destinationGallery = {
    "rim": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQhhTXejg51p-WOcmi86BXRjbECctNPfzJ1Vm8ifIXbjw&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSVKLnLWWkQQmi3EhQ-UyUtGcYfwqn1XX0DEYMV3rmzSA&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSzqCavjn9qRRDzAoNutRrtli4EuAN6LJeq1-3fEebA9w&s=10"],

    "pariz": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTLvIRtlT-Jj8MPcHrDl8k4PpNsW9l1MFgf2lLGp1aW4A&s=10",
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQJ58h39pzwljEpQNcZF0YUK1C_Ohm11vhPk6qf2SX-g&s=10", 
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSWjtg7Ceb_-GvctZfd9beavEktbDHb280qWJ5E1GdcWg&s=10"],
    
    "london": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRAQp3Tb9ueE4iA6cukv7HTmn80kbnJVq6TcAhtH6tdeA&s=10",
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRElvm6MEqExHK7_caSwIKhSRngOgdGBHhpmsWtj4ioUQ&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSEGrkzgOvvgcBoDieG_Cm5yaU3zezp5WylS_GSdy-oCQ&s=10"],
    
    "istanbul": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT96rbkicekSoYOrH-a_vwqZ7Numx-FweE4P9pDdgSE8Q&s=10",
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCW3LVD5p8hizckOLAyr2MHLxW8aGffEudskgSGzjkCQ&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYtXwfM32Xj6zzyxXNz_LAjzKZSf0loqc59km1XgGmtQ&s=10"],
    
    "tokio": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRWf387ngubsSQHS_AYfxaiLGg019f_YMcrlT8-XVak5g&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSA9XFDRDEa9BuCSdRNmdfvSjvx5-hG6T3gwOrcV_GdNA&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRyuSLWbZ3sdsuRP8UNDC08B6A4j0LzZ6sriNTpZEasuA&s=10"],
    
    "budimpesta": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS83UhWrio8vLyDRvRPA2rXdqljeuFXZuKtK--owq4YQA&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ_N5n2NtR7kpsJPAdEU63mrbpxysJoI6dJaApIQMfEeg&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS3rv-Tb_dYS69ERKBeFFEkOSJV1dHXg_3HBtrblPH_vg&s=10"],
    
    "prag": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ58zKCJJfT-0UlWSg7bVJl4vkU05Yydy8ZjRRipIMnYw&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSqXCr-_U7kmCDPbxefRdZXVI1xyT9zMJWcUg-IUgsp1w&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGEfMwz70CS-1VaSMjuAif1rmp9lfesSGRH-8XDsgMjA&s=10"],
    
    "bec": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwoiLLke48i5mKptbAnYZNQj4RlvQ2f5YPovVODJbxng&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSRuQcyw0AVlQVhZreWtbR1TD43_5fBp1rbzoxgFQC4AQ&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTLL79X6jwzLB-qd8nWvqrjQ6-Orwt-fEgJN0rYDR6zMA&s=10"],
    
    "atina": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTgTvXYpL18M6-0pDY_G0bIr3omNUx_ZmnYjxeBV4tF7g&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvPvC-qOb_77lcSheiYj0Db4CcprUtOHnqf7_PghZeTQ&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQB1FcuPY1IUhsU9Wm4CH0DVNs4V2Su_p28c95TtkXDcA&s=10"],
    
    "madrid": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcReB9UltX9ccXFN2-4ObqGw_WgFvaumpDjwe9EDkB3F9g&s=10",
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQoOZLBxDVqsG0FoPDa1kcGtu_nC7l1doYi4Ega-G8DOg&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTQuR_uUL8wD31n0WXSLm47j6YO4OMX18hzSKfNmxEHNw&s=10"],
    
    "amsterdam": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQV5WqLQtT2Dy-t1IH-R6gBSP5IckpyU6tV_oZRrbHQnA&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSXdi7X1JePd3pp2BmLpC_AA_BN83BM-ylDeQ4K1wBTbw&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTeWbECKXw29gYaJyv9yt7EPP7MpQxZfNDH3TqfpQM2Ug&s=10"],
    
    "venecija": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR2z0MUojIOs3OruJ4hBf6Jdyc4XCAaz55FVcqWGY8r0w&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSuttkcpIiuk07JkBn2bMEWCOKjnEfkSF9fEvm4cryHtQ&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQMIEdP5fnAxNRsMl7Foe7FyZYHgif7uq58SXOSq4uqOg&s=10"],
    
    "milano": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDUDb6QUl5MvCriZ7pyAJXLWXDZYV_TikRlYn5VNdjyQ&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvZJcdl3Fgeu2SDeQBF7ZD2TZMdRSorbNhyzmti0j_Wg&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQTJgdII0F5OKXbPCEwLBhF8f7caA6MH2t73ZeqLvUjLQ&s=10"],
    
    "napulj": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR9jccgg5SZ1vDoKHADsToKUScWCa-r9p_ltp9Cch8_fA&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQp8pmPK2aT79ks2h2O7JGtdFiareScCgerUQx56WCg6Q&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTVtVCbePWhhYbJY1AFS3gBdCwLGj_T84Bvc7-rjCZxmg&s=10"],
    
    "nice": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTrWLJGzxHLiV6Y-XwICoH4dWEPqOPcLg-mM6Tlfj5bvQ&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRbZC4fozPntqD_uAX_mQtourO8HTr9-6PMyE7TcYDiBA&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS4MaBvS_42cLVvImQgvMqyE5N-18JmAotQs-mZi9eltA&s=10"],
    
    "lisabon": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUFGDFzp37QH_Ne93Nt_0jpxxHFwXoXhqy1JEuN4merw&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRB7-1wSGeBDTld7tt6wylyBG7wM_3tAKI9nWxnfPqEKA&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS89USjzsKFN1n_PEFkheDo7aVRQJx9ENdX1WPxycZ9Yw&s=10"],
    
    "bern": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBOfNwALXx1m9foKQoAvrzkFK0ovJQKBOVFGh9WU1O6Q&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSzylT0uVFEfboFX1L43bVbPTj6QbcnJNRPYpZe-eGccQ&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSmVkGkaaMU5wRo2KzgdDybjTm31WCdRZKQky93IXatMQ&s=10"],
    
    "dubai": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR11ljAyC319SfkmAGtGyfz8WSHQgs0YT3UKbNeUBx37Q&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuxmeBEJV94WLQ5qjnnkrud09GD6BJB6yyiklDdwsZ3w&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSXPC1Q4I49_qNfN06MdGwSyXVLMRghmlSdSRwJtBhqEA&s=10"],
    
    "havana": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQxsBrUhonhCMkvMW6ETa9fP4lGbVpOKObK4aLoc-8DNQ&s=10",
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQsY7biCbjfP802fJnEGKTJAKgg84ZKKiZWxps-Kba8zw&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_0EzHFzerNhB-Jjmiv4GTLscNMfj67VkLTP4NzI025w&s=10"],
        
    "lefkada": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQ04jzm_BghWhgxJPUO72b0vZUbkAvy56rcivCJnfTfw&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToslunMY2bO-GcvFHZK-rFZEd7yP1XxaPn5mZeGDIPQQ&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQJmvIrGNgP8G4s9sX9Gf81fXaNdQvavD0kr3fzD_ATzw&s"],
    
    "zakintos": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZvAER_MZVUF9CGJwQBiO1IHIECeOxVCSpxiUpA5r2sw&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTopcSK-8sAu1OPF29pS18LmzXaA_51cYS7NLvH_0Wahw&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8gdMpEbCsRz9Jq_MBSr-JINpcl0dxAg-yJKKhq7BJBA&s=10"],
    
    "mikonos": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5F5xCuuqHC29U_ms-W2o5kkPRvSbnCtgybNiUiOYVkA&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_MXb2_8fsYLVFNz_ZMEl0l913k-hYmFoZt-TkCz1ZpQ&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTTGUJ5loLoBFWVwjkBBJpuHbrMwWc5uvF1HvYIRz4sVQ&s=10"],
    
    "tasos": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYy2ZLZVlRgG0CFd0G42yFSIq2NKZcYTW8VE0b8Ytr6Q&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdcb-e1uCy9TkSTrXkNv5AsUHNB2S98awQNBWdDHYNBg&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcWBDCi1gJ3strto8PGiSG-b9LjtBycbUzZex5a2esxw&s"],
    
    "budva": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcReTqW9gqpbco91xx3Q_xPBIwMwcz80p7C_Arsy-ifX1g&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHLuQL1K8Jbr9jkE5P1p0ssVItGIfa-EYfQG69VqhSIA&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTZqUCMXzj0NgP7d8cVXJ8Iq6_UTbxV10Kg12LSCnojoQ&s=10"],
    
    "kavala": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWN9KXNm1EFW61F4dWAY2JdAGy6CRYtn3KQ9rGZUNW_w&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvWzUcCq8DD0thTj5Lh1-YjAPXL_NJ2Whw1N0gS9EOWA&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPdVnKpJjGRrFh19Ahg9jN3kqGjcPwO29DJJpaVtxHaA&s=10"],
    
    "kapadokija": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThDdlLHmwLUtEUW7ZL0ZBqJpZgHknHGZnVyCWn_y3lSg&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSKsAhnan8vdSLr06sra1NDMXoE3EptFCPqIk1yoPktTw&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYIA-LLkSRubJoQDWWxwKfa44OxWCGtwzySSywmvgusQ&s=10"],
    
    "kairo": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkGfjafK_XiP2jnvjjl6LrNBpJFI6Zwd3oQQyULlnSAQ&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTzxFZ8T0pjmI14N8CuyUdxQedjcwfmrQdYJIwAQMoLRg&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ3AWypd9eBzyoIIP-yfKQ5sfodNJBnZwLKvxzyuJIjqA&s=10"],
    
    "aleksandria": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRfAQIEzd91u0tuMR-zxMZvjwuNptbSKfYqrMxG5D2-Ow&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVXH_pVltM4KkheGgMXdqmwxsHka_5MneRmcBbvzcmWA&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYzzbrnEBppg3GQc4RDfYcfgImVgovqVUfp2GtLsGFLQ&s=10"],
    
    "moskva": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR92GSi8mQxn1T4HfGtiHqPFLMxDCHjb4Ao0gC594CyYw&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTRut9EU6fomz_aBRgSmgZTSCHocXYRqOpgYSAKsu5MsA&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwTytnfBVhQOl0W_hxyYsJV4o4NZ29Sf5pzPLTPy4W0Q&s=10"],
    
    "male": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6UbLKFP0d2237t_NRoPr5xNMik-_fhFRLnw1tBEfegQ&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvn8k0MuLyNgz4w2fZ7merwkG_a1IivcksZAQ846aW5w&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZ0cTuNRG6AWMN6jK4YJWg_KbzP8wy6cTKgSAyciL35A&s=10"],
    
    "toamasina": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRMWiw34dqAtojRCJgH7bjxT3VMcZLGLnczcQsRwCxAQg&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTpw8CDCg0ZuzTQScwf_5Hv_AADWqVMkF8wJBTTrux44w&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQbND_2-a5MzJN1ay_qkPgK6mT8mwTbArPJeU1PsLSAGg&s=10"],
    
    "bukurest": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbp2tnz1QkxSmRMFwpkDDnIPt6JVMlpmKU_et_HPK6cQ&s=10",
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRKt5dz8sxziFOZyLMldILhCrLFbGKSPri5PjiN5kEvQ&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQSpJEi3f3J3jqSMqk5hbmdNLX-61M6_mEdWvHOd3cCyA&s=10"],
    
    "piza": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSo5Z8_VVs_musIMIbGR4s45bmEUNERGjRoajm0vAEzpA&s=10",
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcA0r_mmcd3JTZJLtA2-a0sVAD2xjVfH4X3Tu2AsN52w&s=10",
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTK5LHnrlKvkegt_fY5ad9gvhYOsMWtawOPWkegxNupgw&s=10"],
    
    "verona": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZB6569lbePYenU5MrCKGvVMacnyiJZgXstk_SQRr0HQ&s=10",
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSWJRsAd3twDWKRU4-sNeTXIwi9-a8I9OgUPY26DSRtjg&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT87HEc5-QSf_ypDI8jS6rB7_1OUFEpJT0nv0T_peYPbA&s=10"],
    
    "lion": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQp5BuoN05awToa5GPY5btlMCTpQ732TltnQzqruQlz7A&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQy223Ieh12Mj140rL8BQnT8iwaSi2PKuJOPv0tNIlNDg&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQmkwryEUtBbH2vtE6LADG4XL44CkPX93gmWnrzqXThNg&s=10"],
    
    "rio de zaneiro": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSow4VzLtqijzhzgu6liPJkb79Gx9kjiQa3Wofv1B4kXA&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6ARucTgaHMayZaPUBmSOYLn-rPiRleCl7gGRrkDO9CQ&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTy4yQHqHVK9uXDjPCTK256AJLxw_VeLWobP_TEL6QDYQ&s=10"],
    
    "viktorija": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSBBbXUSZOyuhoTfzuG0GrGfDIoRDyu_eyUo-G168TXg&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCXMPsvQEkVKCTCJq5uoUsr56sMbuHxO8euHBJ96f3tw&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRjr1_P83xcXWhh-6Qeal-qUg7GxIyS-wLxtxBY-Y3DqA&s=10"],

    "kopenhagen": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT9Pv8MSivuowo7ni6QCcZgIIs_hoGjJbfxGQ1ZvH6EPg&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTa7nujNNVq6IbtprtmIFWIJIWGTCTHSn3AHnUwCHkKkw&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSlvaD_xWvbJjN8etGpg2LJrVMVCvSN-qqz6wfJlXtv3Q&s=10"],

    "pefkohori":["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSZm4w7MHv7gvQR06gMLpDNRZJHaD6xTifDYxcZjUwn4Q&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQanMWPjwz1x4bU674wMFtVzMoeD2aGA9Lp2ovyl3kiRg&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTTBW_03qD1suTf8wg_wfok6SVtIJpst1Kc3yx-FjXhYA&s=10"],    

    "asprovalta": ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR-815hV8S6nczkpj-LKC-OyyyxpXh8495i6whV4GX7qw&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS7P9sXctKuWY9SssxghwXcb1H_LAAbMosW2GADiVGGcQ&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTz2nZQvUDJ7m91VfpDAqQBf4A_gEeWaLXrfW4LRv3Hbg&s=10"],
        
    "minhen":["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRtnq83QeqFOD4sM_GG3r7QJlPRqntuV06_YhmxJc860w&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQdtdr6m-LpgXPCfAg1UgxMuDid5htmRsou_p2EL78fHw&s=10", 
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQh9yHvkLtP4fv711T3iRVwA1QoW1kpuiaqlTW0QQ7UIg&s=10"]    
    };

const grid = document.querySelector("#destination-grid");
const searchInput = document.querySelector("#destination-search");
const countLabel = document.querySelector("#destination-count");
const emptyState = document.querySelector("#empty-state");
let allDestinations = [];

function normalize(value) {
    return String(value ?? "").trim().toLocaleLowerCase("sr-Latn");
}

function getGallery(city) {
    const key = normalize(city);
    return destinationGallery[key] || destinationGallery[key.replaceAll(" ", "")] || [];
}

function destinationDescription(destination) {
    const description = destination.opis?.trim();
    if (description) return description;
    return `Istraži zanimljivosti i otkrij šta ovu destinaciju čini posebnom.`;
}

function createDestinationCard(destination) {
    const card = document.createElement("article");
    card.className = "destination-card";
    const photos = getGallery(destination.naziv)
        .map(url => String(url || "").trim())
        .filter(url => /^https?:\/\//i.test(url));
    const gallery = document.createElement("div");
    gallery.className = "destination-gallery";

    if (photos.length === 0) {
        gallery.classList.add("gallery-empty");
    } else {
        gallery.classList.add(`gallery-${Math.min(photos.length, 3)}`);
        photos.slice(0, 3).forEach((src, index) => {
            const img = document.createElement("img");
            img.src = src;
            img.alt = `${destination.naziv} – fotografija ${index + 1}`;
            img.loading = "lazy";
            //img.referrerPolicy = "no-referrer";
            img.onerror = () => {
                img.remove();
                if (!gallery.querySelector("img")) {
                    gallery.className = "destination-gallery gallery-empty";
                    gallery.textContent = "Fotografija nije dostupna.";
                } else {
                    gallery.classList.remove("gallery-3", "gallery-2", "gallery-1");
                    gallery.classList.add(`gallery-${gallery.querySelectorAll("img").length}`);
                }
            };
            gallery.appendChild(img);
        });
    }

    const info = document.createElement("div");
    info.className = "destination-info";
    const copy = document.createElement("div");
    copy.className = "destination-copy";
    const country = document.createElement("p");
    country.className = "destination-country";
    country.textContent = destination.drzava || "Otkrij destinaciju";
    const title = document.createElement("h2");
    title.textContent = destination.naziv || "Nepoznata destinacija";
    const description = document.createElement("p");
    description.className = "destination-description";
    description.textContent = destinationDescription(destination);
    const meta = document.createElement("div");
    meta.className = "destination-meta";
    if (destination.posecenost) {
        const popularity = document.createElement("span");
        popularity.textContent = `Posećenost: ${destination.posecenost}`;
        meta.appendChild(popularity);
    }
    if (destination.prosecnaCenaBoravka != null) {
        const price = document.createElement("span");
        price.textContent = `Prosečna cena: ${destination.prosecnaCenaBoravka}`;
        meta.appendChild(price);
    }
    copy.append(country, title, description, meta);

    const link = document.createElement("a");
    link.className = "destination-link";
    link.href = `detaljiDestinacije.html?id=${encodeURIComponent(destination.id)}`;
    link.setAttribute("aria-label", `Pogledaj detalje za ${destination.naziv}`);
    link.innerHTML = '<span class="link-label">Otkrij više</span><span aria-hidden="true">→</span>';
    info.append(copy, link);
    card.append(gallery, info);
    return card;
}

function renderDestinations(list) {
    grid.replaceChildren();
    countLabel.textContent = `${list.length} ${list.length === 1 ? "destinacija" : "destinacija za istraživanje"}`;
    emptyState.hidden = list.length !== 0;
    list.forEach(destination => grid.appendChild(createDestinationCard(destination)));
}

async function loadDestinations() {
    if (!DESTINATIONS_API_URL) {
        return;
    }
    try {
        const response = await fetch(DESTINATIONS_API_URL);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        allDestinations = Array.isArray(data) ? data : (data.$values || []);
        renderDestinations(allDestinations);
    } catch (error) {
        console.error("Greška pri učitavanju destinacija:", error);
        countLabel.textContent = "Greška pri povezivanju";
    }
}

const suggestionsBox = document.querySelector("#destination-suggestions");

searchInput?.addEventListener("input", () => {
    const term = normalize(searchInput.value);
    const filtered = allDestinations.filter(d =>
        normalize(d.naziv).includes(term) || normalize(d.drzava).includes(term)
    );
    renderDestinations(filtered);

    suggestionsBox.replaceChildren();

    if (!term || filtered.length === 0) {
        suggestionsBox.hidden = true;
        return;
    }

    filtered.slice(0, 6).forEach(destination => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "offer-suggestion";

        const title = document.createElement("strong");
        title.textContent = destination.naziv || "Nepoznata destinacija";

        const country = document.createElement("span");
        country.textContent = destination.drzava || "";

        item.append(title, country);
        item.addEventListener("click", () => {
            window.location.href =
                `detaljiDestinacije.html?id=${encodeURIComponent(destination.id)}`;
        });

        suggestionsBox.appendChild(item);
    });

    suggestionsBox.hidden = false;
});

loadDestinations();
