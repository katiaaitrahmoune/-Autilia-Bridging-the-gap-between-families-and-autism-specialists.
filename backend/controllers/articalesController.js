import mongoose from "mongoose";
import Artical from "./../models/articalModel.js";
import AppError from "./../Utils/AppError.js";
import catchAsync from "./../Utils/CatchAsync.js";
import fs from "fs"; 
import multer from "multer";
import path from "path";
import pdfParse from "pdf-parse";

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = "uploads/";
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new AppError("Only PDF, JPEG, and PNG files are allowed",400), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 }
});

export const uploadArticle = [
    upload.fields([
        { name: "PdfFile", maxCount: 1 }, 
        { name: "articlePhotos", maxCount: 4 }
    ]),
    catchAsync(async (req, res, next) => {
        if (!req.files || !req.files["PdfFile"]) {
            return next(new AppError("no pdf file are uplouded",400))
        }

        const pdfFilePath = `uploads/${req.files["PdfFile"][0].filename}`;
         const backendUrl = "http://localhost:3000";; 
        const photoUrls = req.files["articlePhotos"] 
    ? req.files["articlePhotos"].map(file => `${backendUrl}/uploads/${file.filename}`)
    : [];

        const pdfData = await fs.promises.readFile(pdfFilePath);
        const parsedPdf = await pdfParse(pdfData);
        const extractedText = parsedPdf.text; 

        const article = await Artical.create({
            title: req.body.title,
            authorsName: req.body.authorsName,
            readingTime: req.body.readingTime,
            category: req.body.category,
            referenceLink: req.body.referenceLink,
            articleSummary: req.body.articleSummary,
            articlePhotos: photoUrls,
            doctorname: req.user.name,
            articleTextFile:extractedText ,
            profilePicture:req.user.profilePicture,
            doctoreId: req.user.id
        });
        console.log("Sent article data:", article);
        res.status(201).json({
            success: true,
            message: "File uploaded and parsed successfully",
            article: article
        });
    })
];


export const getAllArticls = catchAsync(async (req, res, next) => {
    const allArticles = await Artical.find()
    .select('title doctorname readingTime category articleSummary profilePicture  createdAt ');

    if (!allArticles.length) {
        return next(new AppError("No articles found!", 404));
    }
const articalODtheday = 

    res.status(200).json({
        success: true,
        count: allArticles.length,
        articles: allArticles
    });
});

export const getArticl = catchAsync(async (req, res, next) => {

    const articalid = req.params.articalid

     if (!mongoose.isValidObjectId(articalid )) {
        return next(new AppError('Invalid parent ID', 400));
    }

    const artical = await Artical.findById(articalid)
    .select('title authorsName  doctorname profilePicture  createdAt articleTextFile articlePhotos ');

    if (!artical) {
        return next(new AppError("No articles found!", 404));
    }

    res.status(200).json({
        success: true,
        articles: artical
    });
});


export const parentfilter = catchAsync(async (req, res, next) => {
    const filterType = req.params.filterType;
    
    if (!filterType) {
        return next(new AppError('Please provide a filter type', 400));
    }

    let query = {};

    if (filterType === 'Autism-therapy') {
        query.category = 'Autism Therapy';
    } else if (filterType === 'Speech-Development') {
        query.category = 'Speech Development';
    } else if (filterType === 'Parenting-Tips') {
        query.category = 'Parenting Tips';
    } else if (filterType === 'Other') {
        query.category = 'Other';
    } else {
        return next(new AppError('Invalid filter type', 400));
    }

    const articles = await Artical.find(query);

    if (!articles.length) {
        return next(new AppError('No articles found', 404));
    }

    res.status(200).json({
        success: true,
        data: articles
    });
});


export const doctorefilter = catchAsync(async (req, res, next) => {
    const filterType = req.params.filterType;
    const doctorename = req.user.name

    if (!filterType) {
        return next(new AppError('Please provide a filter type', 400));
    }

    let query = {};

    if (filterType === 'my-articals') {
        query.doctorname = doctorename ;
    } else if (filterType === 'Other’s-articals') {
        query.doctorname = {$ne : doctorename };
    }else {
        return next(new AppError('Invalid filter type', 400));
    }

    const articles = await Artical.find(query);

    if (!articles.length) {
        return next(new AppError('No articles found', 404));
    }

    res.status(200).json({
        success: true,
        data: articles
    });
});

export const todayArtical = catchAsync(async (req,res,next)=>{

    const allArticles = await Artical.find().select('title _id'); 

    if (allArticles.length === 0) {
      return res.status(404).json({ message: "No articles found" });
    }
    
    const randomIndex = Math.floor(Math.random() * allArticles.length);
    const randomArticle = allArticles[randomIndex];
    
    res.status(200).json({
        success: true,
        data: randomArticle 
    });
})

